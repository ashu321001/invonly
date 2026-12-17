"use server"

import { getSupabase } from "@/lib/supabase/server"
import { mode } from "@/lib/server/env"
import { currentAccount } from "@/lib/server/auth"
import { notifyAdmins, sendEmail } from "@/lib/server/email"
import { alertTelegram } from "@/lib/server/telegram"
import { functionLabels } from "@/lib/format-labels"
import { logError } from "@/lib/server/alert"
import {
  candidateLeadSchema,
  profileSyncSchema,
  recruiterLeadSchema,
  verifiedSchema,
  type CandidateLeadInput,
  type LeadBasicsInput,
  type ProfileSyncInput,
  type RecruiterLeadInput,
  type VerifiedInput,
} from "@/lib/leads/schemas"

/**
 * Lead capture. Each function validates its input, writes with the server's
 * secret key, and reports only whether it worked: callers never see data
 * back. With no Supabase configured, every call is a quiet no-op.
 *
 * With sign-in on ("live"), a lead that belongs to an account can only be
 * changed by that account.
 */
type Result = { ok: boolean }

const MAX_PROFILE_BYTES = 60_000
const now = () => new Date().toISOString()

function fail(where: string, error: { message?: string } | null | undefined): Result {
  // Message only: never log the person's details
  if (error?.message) logError("saving", `${where}: ${error.message}`)
  else console.error(`[leads] ${where}: invalid input`)
  return { ok: false }
}

/** A refused request (not a server problem): log it, but don't alert the admins */
function deny(where: string, why: string): Result {
  console.warn(`[leads] ${where}: refused (${why})`)
  return { ok: false }
}

/**
 * May the current visitor change this lead? With sign-in on, only the
 * signed-in owner, and the lead must already exist (it is created when the
 * emailed code is confirmed). Without sign-in, unclaimed leads are open.
 */
async function canWrite(leadId: string): Promise<boolean> {
  const db = getSupabase()!
  const { data } = await db.from("candidate_leads").select("account_id").eq("id", leadId).maybeSingle()
  if (mode() === "live" && !data?.account_id) return false
  if (!data?.account_id) return true // sign-in off: no accounts yet
  const account = await currentAccount()
  return account?.id === data.account_id
}

function leadRow(leadId: string, v: LeadBasicsInput & { name: string; email: string }) {
  return {
    id: leadId,
    updated_at: now(),
    name: v.name,
    email: v.email.toLowerCase(),
    phone: v.phone || null,
    path: v.path ?? null,
    invite_code: v.inviteCode || null,
    experience: v.answers?.experience ?? null,
    discipline: v.answers?.discipline ?? null,
    location: v.answers?.location ?? null,
    source: v.source ?? {},
  }
}

export async function recordCandidateLead(input: CandidateLeadInput): Promise<Result> {
  const db = getSupabase()
  // With sign-in on, leads are created when the emailed code is confirmed
  if (!db || mode() === "live") return { ok: false }
  const parsed = candidateLeadSchema.safeParse(input)
  if (!parsed.success) return fail("candidate", null)
  const v = parsed.data
  if (v.website) return { ok: true } // a bot: pretend it worked, save nothing
  if (!(await canWrite(v.leadId))) return deny("candidate", "not allowed")

  const { error } = await db.from("candidate_leads").upsert(leadRow(v.leadId, v))
  return error ? fail("candidate", error) : { ok: true }
}

export async function syncCandidateProfile(input: ProfileSyncInput, submitted = false): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = profileSyncSchema.safeParse(input)
  if (!parsed.success) return fail("profile", null)
  const v = parsed.data
  if (JSON.stringify(v.profile).length > MAX_PROFILE_BYTES) return deny("profile", "too large")
  if (!(await canWrite(v.leadId))) return deny("profile", "not allowed")

  // If the first save never landed, rebuild the lead from what the browser kept.
  // Not with sign-in on: there, leads only come from a confirmed email code.
  if (mode() !== "live" && v.lead?.name && v.lead.email) {
    const repaired = await db
      .from("candidate_leads")
      .upsert(leadRow(v.leadId, { ...v.lead, name: v.lead.name, email: v.lead.email }), { onConflict: "id", ignoreDuplicates: true })
    if (repaired.error) return fail("repair", repaired.error)
  }

  const at = now()
  // Searchable summary columns, from the profile itself
  const snap = (v.profile ?? {}) as {
    employment?: { title?: string; company?: string; function?: string; totalYears?: number }
    preferences?: { cities?: string[] }
  }
  const years = snap.employment?.totalYears
  const summary = {
    ...(typeof years === "number" ? { experience: years === 0 ? "Under 1 yr" : `${years}${years >= 25 ? "+" : ""} yrs` } : {}),
    ...(snap.employment?.function ? { discipline: String(snap.employment.function).slice(0, 40) } : {}),
    ...(snap.preferences?.cities?.length ? { location: snap.preferences.cities.slice(0, 5).join(", ").slice(0, 200) } : {}),
  }
  const profile = await db
    .from("candidate_profiles")
    .upsert({ lead_id: v.leadId, profile: v.profile, updated_at: at })
  if (profile.error) return fail("profile", profile.error)

  const lead = await db
    .from("candidate_leads")
    .update({
      updated_at: at,
      last_step: v.step,
      completed_steps: v.completedSteps,
      ...summary,
      ...(submitted ? { submitted_at: at } : {}),
    })
    .eq("id", v.leadId)
    .select("name, email, created_at")
    .maybeSingle()
  if (lead.error) return fail("profile", lead.error)
  if (!lead.data) return fail("profile", { message: "no lead" })

  // Status only ever moves forward
  const status = submitted
    ? await db.from("candidate_leads").update({ status: "submitted" }).eq("id", v.leadId).in("status", ["signed_up", "onboarding"])
    : await db.from("candidate_leads").update({ status: "onboarding" }).eq("id", v.leadId).eq("status", "signed_up")
  if (status.error) return fail("profile", status.error)

  if (submitted) {
    const p = snap
    const mins = Math.round((Date.now() - new Date(lead.data.created_at as string).getTime()) / 60000)
    alertTelegram(
      "📝 Profile submitted for review",
      [
        ["Name", lead.data.name],
        ["Role", [p.employment?.title, p.employment?.company].filter(Boolean).join(" at ") || null],
        ["Field", summary.discipline ? (functionLabels as Record<string, string>)[summary.discipline] ?? summary.discipline : null],
        ["Experience", summary.experience ?? null],
        ["Wants", summary.location ?? null],
        ["Onboarding took", mins < 120 ? `${mins} min` : `${Math.round(mins / 60)} h`],
      ],
      `/admin/candidates/${v.leadId}`
    )
  }
  if (submitted && mode() === "live") {
    const first = lead.data.name.split(" ")[0]
    await Promise.all([
      sendEmail(lead.data.email, "We’ve got your application", {
        heading: `Thanks, ${first}. Your application is in.`,
        lines: [
          "A person reviews every profile, usually within 72 hours.",
          "Next, confirm your work or college email so we can verify where you work. We’ll email you as soon as there’s a decision.",
        ],
      }),
      notifyAdmins(`New application: ${lead.data.name}`, [`${lead.data.name} submitted their profile for review.`], `/admin/candidates/${v.leadId}`),
    ]).catch(() => {})
  }
  return { ok: true }
}

export async function markCandidateVerified(input: VerifiedInput): Promise<Result> {
  const db = getSupabase()
  // With sign-in on, verification goes through an emailed code (confirmWorkEmail)
  if (!db || mode() === "live") return { ok: false }
  const parsed = verifiedSchema.safeParse(input)
  if (!parsed.success) return fail("verified", null)
  const v = parsed.data
  if (!(await canWrite(v.leadId))) return deny("verified", "not allowed")
  const { data, error } = await db
    .from("candidate_leads")
    .update({
      status: "verified",
      updated_at: now(),
      verified_at: now(),
      verified_email: v.email.toLowerCase(),
      verification_kind: v.kind,
    })
    .eq("id", v.leadId)
    .select("id")
  if (error) return fail("verified", error)
  return data?.length ? { ok: true } : fail("verified", { message: "no lead" })
}

export async function recordRecruiterLead(input: RecruiterLeadInput): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = recruiterLeadSchema.safeParse(input)
  if (!parsed.success) return fail("recruiter", null)
  const v = parsed.data

  let accountId: string | null = null
  if (mode() === "live") {
    const account = await currentAccount()
    if (!account || account.email !== v.workEmail.toLowerCase()) return deny("recruiter", "not signed in")
    accountId = account.id
    // Never overwrite someone else's record
    const existing = await db.from("recruiter_leads").select("account_id").eq("id", v.leadId).maybeSingle()
    if (existing.data && existing.data.account_id !== accountId) return deny("recruiter", "not allowed")
  }

  const { error } = await db.from("recruiter_leads").upsert({
    id: v.leadId,
    updated_at: now(),
    account_id: accountId,
    name: v.name,
    work_email: v.workEmail.toLowerCase(),
    title: v.title || null,
    company_name: v.company.name,
    company_domain: v.company.domain.toLowerCase(),
    company: { ...v.company, ...(v.hiringVolume ? { hiringVolume: v.hiringVolume } : {}) },
    hires_for: v.hiresFor,
    source: v.source,
  })
  if (error) return fail("recruiter", error)
  alertTelegram(
    "🏢 Recruiter early-access request",
    [
      ["Name", `${v.name}${v.title ? `, ${v.title}` : ""}`],
      ["Company", v.company.name],
      ["Work email", v.workEmail],
      ["Domain", v.company.domain],
      ["Hires for", v.hiresFor.length ? v.hiresFor.map((f) => (functionLabels as Record<string, string>)[f] ?? f).join(", ") : null],
      ["Next 3 months", v.hiringVolume ?? null],
    ],
    "/admin/recruiters"
  )
  if (mode() === "live") {
    await notifyAdmins(
      `Recruiter to verify: ${v.company.name}`,
      [`${v.name} (${v.title || "recruiter"}) at ${v.company.name} asked for verified access.`],
      "/admin/recruiters"
    ).catch(() => {})
  }
  return { ok: true }
}
