"use server"

import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { mode, siteUrl } from "@/lib/server/env"
import { logError } from "@/lib/server/alert"
import { sendEmail } from "@/lib/server/email"
import { alertTelegram } from "@/lib/server/telegram"
import { currentCandidate, currentRecruiter } from "@/lib/server/people"
import { blockedNames, LEAD_RECORD_COLS, toRecord, type LeadForRecord } from "@/lib/server/jobs"
import type { CandidateRecord } from "@/types/candidate"
import type { PipelineStage } from "@/types/recruiter"

/**
 * The real pool, for verified recruiters: accepted members only, never those
 * who paused search or blocked this company. Contact details only for people
 * this recruiter unlocked or who applied to their jobs.
 */
type Fail = { ok: false; error: string }
const fail = (error: string): Fail => ({ ok: false, error })
const OFF: Fail = fail("This needs sign-in, which isn’t switched on here.")
const NOT_RECRUITER: Fail = fail("Please sign in with verified recruiter access.")
const uuid = z.uuid()

export type LiveUnlock = { candidateId: string; at: string; stage: PipelineStage | null; note: string; label: string | null }

export type LiveRecruiter = {
  credits: number
  unlocks: LiveUnlock[]
  pool: CandidateRecord[]
  /** Candidates who applied to this recruiter's jobs (contact open, no credit) */
  applied: string[]
}

export async function recruiterLive(): Promise<({ ok: true } & LiveRecruiter) | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  const db = getSupabase()!
  const company = me.lead.company.name.toLowerCase()

  const [leads, unlocks, jobs] = await Promise.all([
    db.from("candidate_leads").select(LEAD_RECORD_COLS).eq("decision", "accepted").order("decided_at", { ascending: false }).limit(2000),
    db.from("unlocks").select("candidate_lead_id, created_at, stage, note, search_label").eq("recruiter_lead_id", me.lead.id),
    db.from("jobs").select("id").eq("recruiter_lead_id", me.lead.id),
  ])
  if (leads.error) return fail("We couldn’t load the pool. Please try again.")
  const jobIds = (jobs.data ?? []).map((j) => j.id as string)
  const applied = new Set<string>()
  if (jobIds.length) {
    const apps = await db.from("job_applications").select("candidate_lead_id").in("job_id", jobIds).neq("status", "withdrawn")
    for (const a of apps.data ?? []) applied.add(a.candidate_lead_id as string)
  }
  const unlockRows = (unlocks.data ?? []) as { candidate_lead_id: string; created_at: string; stage: PipelineStage | null; note: string | null; search_label: string | null }[]
  const opened = new Set(unlockRows.map((u) => u.candidate_lead_id))

  const pool: CandidateRecord[] = []
  for (const l of leads.data as unknown as LeadForRecord[]) {
    // Blocked companies never see the person, not even people who applied elsewhere
    if (blockedNames(l).includes(company)) continue
    const record = toRecord(l, opened.has(l.id) || applied.has(l.id))
    // Paused people stay hidden, unless they applied to this recruiter or were unlocked already
    if (!record.searchable && !applied.has(l.id) && !opened.has(l.id)) continue
    pool.push(record)
  }
  return {
    ok: true,
    credits: me.lead.credits,
    applied: [...applied],
    pool,
    unlocks: unlockRows.map((u) => ({ candidateId: u.candidate_lead_id, at: u.created_at, stage: u.stage, note: u.note ?? "", label: u.search_label })),
  }
}

export async function unlockLive(
  candidateId: string,
  label?: string
): Promise<{ ok: true; charged: boolean; credits: number; contact: { email: string; phone: string } } | { ok: false; error: string; reason?: "no-credits" }> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  if (!uuid.safeParse(candidateId).success) return fail("That profile isn’t available.")
  const db = getSupabase()!
  const { data: lead } = await db.from("candidate_leads").select(LEAD_RECORD_COLS).eq("id", candidateId).eq("decision", "accepted").maybeSingle()
  if (!lead) return fail("That profile isn’t available.")
  const l = lead as unknown as LeadForRecord
  if (blockedNames(l).includes(me.lead.company.name.toLowerCase())) return fail("That profile isn’t available.")

  const res = await db.rpc("unlock_candidate", {
    p_recruiter: me.lead.id,
    p_candidate: candidateId,
    p_company: me.lead.company.name,
    p_label: (label ?? "").slice(0, 120) || null,
  })
  if (res.error) {
    logError("unlocks", `Unlock failed: ${res.error.message}`)
    return fail("We couldn’t unlock this profile. Please try again.")
  }
  const row = (Array.isArray(res.data) ? res.data[0] : res.data) as { unlocked: boolean; charged: boolean; credits: number } | null
  if (!row?.unlocked) return { ok: false, error: "You’re out of credits.", reason: "no-credits" }

  if (row.charged) {
    // Tell the candidate, as promised: they see every company that unlocks them
    await sendEmail(l.email, `${me.lead.company.name} unlocked your profile`, {
      heading: `${me.lead.company.name} unlocked your profile`,
      lines: [
        `${me.lead.name}${me.lead.title ? `, ${me.lead.title}` : ""} at ${me.lead.company.name} can now see your email and phone number.`,
        "Not interested? You can block the company or report spam from your Recruiters page.",
      ],
      cta: { label: "See who unlocked you", href: `${siteUrl()}/unlocks` },
    }).catch(() => {})
    alertTelegram("🔓 Profile unlocked", [["Company", me.lead.company.name], ["Recruiter", me.lead.name], ["Candidate", l.name]], `/admin/candidates/${l.id}`)
  }
  return { ok: true, charged: row.charged, credits: row.credits, contact: { email: l.email, phone: l.phone ?? "" } }
}

const stages = ["contacted", "interviewing", "offer", "hired", "not-a-fit"] as const

export async function saveUnlockProgress(candidateId: string, patch: { stage?: PipelineStage; note?: string }): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  if (!uuid.safeParse(candidateId).success) return fail("Please try again.")
  if (patch.stage && !stages.includes(patch.stage)) return fail("Please try again.")
  const note = patch.note === undefined ? undefined : patch.note.slice(0, 2000)
  const { data, error } = await getSupabase()!
    .from("unlocks")
    .update({ ...(patch.stage ? { stage: patch.stage } : {}), ...(note !== undefined ? { note } : {}), updated_at: new Date().toISOString() })
    .eq("recruiter_lead_id", me.lead.id)
    .eq("candidate_lead_id", candidateId)
    .select("id")
  if (error) return fail("We couldn’t save that.")
  return data?.length ? { ok: true } : fail("Unlock this profile first.")
}

export async function requestCredits(note: string): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  alertTelegram(
    "🪙 Credits requested",
    [
      ["Company", me.lead.company.name],
      ["Recruiter", `${me.lead.name} · ${me.lead.work_email}`],
      ["Credits left", String(me.lead.credits)],
      ["Note", note.slice(0, 500) || null],
    ],
    "/admin/recruiters"
  )
  return { ok: true }
}

/* ---------------- Candidates: who unlocked me ---------------- */

export type MyUnlock = { id: string; company: string; recruiter: string; title: string; at: string; label: string | null }

export async function myUnlocks(): Promise<{ ok: true; unlocks: MyUnlock[] } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentCandidate()
  if (!me) return fail("Please sign in.")
  const { data, error } = await getSupabase()!
    .from("unlocks")
    .select("id, company_name, search_label, created_at, recruiter_leads ( name, title )")
    .eq("candidate_lead_id", me.lead.id)
    .order("created_at", { ascending: false })
  if (error) return { ok: true, unlocks: [] }
  type Row = { id: string; company_name: string; search_label: string | null; created_at: string; recruiter_leads: { name: string; title: string | null } | null }
  return {
    ok: true,
    unlocks: (data as unknown as Row[]).map((u) => ({
      id: u.id,
      company: u.company_name,
      recruiter: u.recruiter_leads?.name ?? "A recruiter",
      title: u.recruiter_leads?.title ?? "",
      at: u.created_at,
      label: u.search_label,
    })),
  }
}

const reportSchema = z.object({
  company: z.string().trim().min(1).max(120),
  reason: z.enum(["spam", "not-real-role", "asked-for-money", "other"]),
  note: z.string().trim().max(1000).optional(),
})

export async function reportCompany(input: z.input<typeof reportSchema>): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return { ok: true }
  const me = await currentCandidate()
  if (!me) return fail("Please sign in.")
  const p = reportSchema.safeParse(input)
  if (!p.success) return fail("Please choose a reason.")
  const { error } = await getSupabase()!
    .from("spam_reports")
    .insert({ candidate_lead_id: me.lead.id, company_name: p.data.company, reason: p.data.reason, note: p.data.note || null })
  if (error) logError("reports", `Couldn’t save a report: ${error.message}`)
  alertTelegram("🚩 Report from a candidate", [["Company", p.data.company], ["Reason", p.data.reason], ["Note", p.data.note || null]], `/admin/candidates/${me.lead.id}`)
  return { ok: true }
}

/** A short-lived link to a candidate's CV, for recruiters who unlocked them or got their application */
export async function candidateCvLink(candidateId: string): Promise<{ ok: true; url: string } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  if (!uuid.safeParse(candidateId).success) return fail("That CV isn’t available.")
  const db = getSupabase()!
  const [lead, unlock, jobs] = await Promise.all([
    db.from("candidate_leads").select("cv_path").eq("id", candidateId).eq("decision", "accepted").maybeSingle(),
    db.from("unlocks").select("id").eq("recruiter_lead_id", me.lead.id).eq("candidate_lead_id", candidateId).maybeSingle(),
    db.from("jobs").select("id").eq("recruiter_lead_id", me.lead.id),
  ])
  let allowed = Boolean(unlock.data)
  const jobIds = (jobs.data ?? []).map((j) => j.id as string)
  if (!allowed && jobIds.length) {
    const app = await db.from("job_applications").select("id").eq("candidate_lead_id", candidateId).in("job_id", jobIds).neq("status", "withdrawn").limit(1)
    allowed = Boolean(app.data?.length)
  }
  if (!allowed) return fail("Unlock this profile to see the CV.")
  const path = lead.data?.cv_path as string | null | undefined
  if (!path) return fail("They haven’t uploaded a CV yet.")
  const signed = await db.storage.from("cvs").createSignedUrl(path, 600)
  if (signed.error || !signed.data) return fail("We couldn’t open the CV. Please try again.")
  return { ok: true, url: signed.data.signedUrl }
}
