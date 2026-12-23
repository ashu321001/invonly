"use server"

import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { isAdminEmail, mode, siteUrl, aiEnabled } from "@/lib/server/env"
import { currentAccount } from "@/lib/server/auth"
import { sendEmail } from "@/lib/server/email"
import { logError } from "@/lib/server/alert"
import { reviewCandidate, type AiReview } from "@/lib/server/ai"
import { notifyRecruiterOfApplicant } from "@/lib/server/notify"
import { updateTag } from "next/cache"

const EARLY_ACCESS_CREDITS = 10

/**
 * Admin console. Every function checks that the signed-in account’s email
 * is listed in ADMIN_EMAILS before reading or changing anything.
 */
type Fail = { ok: false; error: string }

async function requireAdmin(): Promise<{ email: string } | null> {
  if (mode() !== "live") return null
  const account = await currentAccount()
  return account && isAdminEmail(account.email) ? { email: account.email } : null
}
const denied: Fail = { ok: false, error: "Admins only. Sign in with an admin email." }

export type CandidateFilter = "to_review" | "in_progress" | "accepted" | "waitlist" | "not_now" | "all"

export type CandidateRow = {
  id: string
  name: string
  email: string
  status: string
  created_at: string
  submitted_at: string | null
  verified_at: string | null
  verified_email: string | null
  decision: "accepted" | "waitlist" | "not_now" | null
  decided_at: string | null
  member_no: number | null
  experience: string | null
  discipline: string | null
  location: string | null
  last_step: string | null
}

export async function adminOverview(): Promise<
  { ok: true; aiEnabled: boolean; counts: Record<CandidateFilter, number> & { recruiters_pending: number } } | Fail
> {
  if (!(await requireAdmin())) return denied
  const db = getSupabase()!
  const head = { count: "exact" as const, head: true }
  const [toReview, inProgress, accepted, waitlist, notNow, all, recruiters] = await Promise.all([
    db.from("candidate_leads").select("id", head).not("submitted_at", "is", null).is("decision", null),
    db.from("candidate_leads").select("id", head).is("submitted_at", null),
    db.from("candidate_leads").select("id", head).eq("decision", "accepted"),
    db.from("candidate_leads").select("id", head).eq("decision", "waitlist"),
    db.from("candidate_leads").select("id", head).eq("decision", "not_now"),
    db.from("candidate_leads").select("id", head),
    db.from("recruiter_leads").select("id", head).eq("status", "pending_verification"),
  ])
  return {
    ok: true,
    aiEnabled: aiEnabled(),
    counts: {
      to_review: toReview.count ?? 0,
      in_progress: inProgress.count ?? 0,
      accepted: accepted.count ?? 0,
      waitlist: waitlist.count ?? 0,
      not_now: notNow.count ?? 0,
      all: all.count ?? 0,
      recruiters_pending: recruiters.count ?? 0,
    },
  }
}

export async function adminListCandidates(filter: CandidateFilter, search = ""): Promise<{ ok: true; rows: CandidateRow[] } | Fail> {
  if (!(await requireAdmin())) return denied
  let q = getSupabase()!
    .from("candidate_leads")
    .select(
      "id, name, email, status, created_at, submitted_at, verified_at, verified_email, decision, decided_at, member_no, experience, discipline, location, last_step"
    )
    .limit(200)
  if (filter === "to_review") q = q.not("submitted_at", "is", null).is("decision", null).order("submitted_at", { ascending: true })
  else if (filter === "in_progress") q = q.is("submitted_at", null).order("created_at", { ascending: false })
  else if (filter === "all") q = q.order("created_at", { ascending: false })
  else q = q.eq("decision", filter).order("decided_at", { ascending: false })
  const term = search.trim().replace(/[%,()]/g, "")
  if (term) q = q.or(`name.ilike.%${term}%,email.ilike.%${term}%`)
  const { data, error } = await q
  if (error) return { ok: false, error: error.message }
  return { ok: true, rows: (data ?? []) as CandidateRow[] }
}

export async function adminGetCandidate(id: string): Promise<
  | {
      ok: true
      lead: CandidateRow & {
        phone: string | null
        path: string | null
        invite_code: string | null
        source: Record<string, string>
        verification_kind: string | null
        decision_note: string | null
        decided_by: string | null
        cv_path: string | null
        cv_extract: unknown
        ai_review: AiReview | null
        completed_steps: string[]
      }
      profile: Record<string, unknown> | null
      cvUrl: string | null
      aiEnabled: boolean
    }
  | Fail
> {
  if (!(await requireAdmin())) return denied
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Not found." }
  const db = getSupabase()!
  const [lead, profile] = await Promise.all([
    db.from("candidate_leads").select("*").eq("id", id).maybeSingle(),
    db.from("candidate_profiles").select("profile").eq("lead_id", id).maybeSingle(),
  ])
  if (!lead.data) return { ok: false, error: "Not found." }
  let cvUrl: string | null = null
  if (lead.data.cv_path) {
    const signed = await db.storage.from("cvs").createSignedUrl(lead.data.cv_path, 600)
    cvUrl = signed.data?.signedUrl ?? null
  }
  return { ok: true, lead: lead.data, profile: (profile.data?.profile as Record<string, unknown>) ?? null, cvUrl, aiEnabled: aiEnabled() }
}

export async function adminAiReview(id: string): Promise<{ ok: true; review: AiReview } | Fail> {
  if (!(await requireAdmin())) return denied
  if (!aiEnabled()) return { ok: false, error: "Add ANTHROPIC_API_KEY to use the AI summary." }
  const db = getSupabase()!
  const [lead, profile] = await Promise.all([
    db.from("candidate_leads").select("name, experience, discipline, location, path, verified_email, verification_kind, cv_path, cv_extract").eq("id", id).maybeSingle(),
    db.from("candidate_profiles").select("profile").eq("lead_id", id).maybeSingle(),
  ])
  if (!lead.data) return { ok: false, error: "Not found." }
  let pdf: string | null = null
  if (lead.data.cv_path?.endsWith(".pdf")) {
    const file = await db.storage.from("cvs").download(lead.data.cv_path)
    if (file.data) pdf = Buffer.from(await file.data.arrayBuffer()).toString("base64")
  }
  const { cv_path: _path, ...application } = lead.data
  void _path
  const review = await reviewCandidate({ ...application, profile: profile.data?.profile ?? null }, pdf)
  if (!review) return { ok: false, error: "The AI summary didn’t work this time. Try again." }
  await db.from("candidate_leads").update({ ai_review: review }).eq("id", id)
  return { ok: true, review }
}

const decisionSchema = z.object({
  id: z.uuid(),
  decision: z.enum(["accepted", "waitlist", "not_now"]),
  note: z.string().trim().min(10, "Write a short reason (it’s shown to the candidate).").max(1200),
})

export async function adminDecideCandidate(input: z.input<typeof decisionSchema>): Promise<{ ok: true; memberNo: number | null } | Fail> {
  const admin = await requireAdmin()
  if (!admin) return denied
  const parsed = decisionSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." }
  const { id, decision, note } = parsed.data
  const db = getSupabase()!
  const { data: lead } = await db.from("candidate_leads").select("name, email, member_no").eq("id", id).maybeSingle()
  if (!lead) return { ok: false, error: "Not found." }

  let memberNo: number | null = lead.member_no
  if (decision === "accepted" && !memberNo) {
    const next = await db.rpc("next_member_no")
    if (next.error) return { ok: false, error: next.error.message }
    memberNo = next.data as number
  }
  const at = new Date().toISOString()
  const { error } = await db
    .from("candidate_leads")
    .update({ decision, decision_note: note, decided_at: at, decided_by: admin.email, member_no: memberNo, updated_at: at })
    .eq("id", id)
  if (error) return { ok: false, error: error.message }

  const first = lead.name.split(" ")[0]
  const sent =
    decision === "accepted"
      ? await sendEmail(lead.email, "You’re in. Welcome to InvOnly", {
          heading: `Welcome in, ${first}.`,
          lines: [note, `You’re member No. ${String(memberNo).padStart(4, "0")}. Verified recruiters can now find you, and you’ll see every company that unlocks your profile.`],
          cta: { label: "See your membership", href: `${siteUrl()}/login` },
        })
      : await sendEmail(lead.email, "Your InvOnly decision", {
          heading: decision === "waitlist" ? `${first}, you’re on the waitlist` : `${first}, not this time`,
          lines: [note, "Sign in to see the details and what would help."],
          cta: { label: "Sign in", href: `${siteUrl()}/login` },
        })
  if (!sent.ok) logError("decision email", "A decision was saved but its email didn’t send.")

  // Applications made while in review now reach the recruiters
  if (decision === "accepted") {
    const held = await db
      .from("job_applications")
      .select("jobs ( id, title, recruiter_lead_id, status )")
      .eq("candidate_lead_id", id)
      .eq("status", "applied")
    for (const a of (held.data ?? []) as unknown as { jobs: { id: string; title: string; recruiter_lead_id: string | null; status: string } | null }[]) {
      if (a.jobs?.status === "live") await notifyRecruiterOfApplicant(a.jobs, lead.name)
    }
  }
  return { ok: true, memberNo }
}

export type RecruiterRow = {
  id: string
  name: string
  work_email: string
  title: string | null
  company_name: string | null
  company_domain: string | null
  hires_for: string[]
  company: { hiringVolume?: string } | null
  credits: number
  status: "pending_verification" | "verified" | "rejected"
  decision_note: string | null
  created_at: string
}

export async function adminListRecruiters(filter: "pending" | "all"): Promise<{ ok: true; rows: RecruiterRow[] } | Fail> {
  if (!(await requireAdmin())) return denied
  let q = getSupabase()!
    .from("recruiter_leads")
    .select("id, name, work_email, title, company_name, company_domain, hires_for, company, credits, status, decision_note, created_at")
    .order("created_at", { ascending: false })
    .limit(200)
  if (filter === "pending") q = q.eq("status", "pending_verification")
  const { data, error } = await q
  if (error) return { ok: false, error: error.message }
  return { ok: true, rows: (data ?? []) as RecruiterRow[] }
}

const recruiterDecisionSchema = z.object({
  id: z.uuid(),
  status: z.enum(["verified", "rejected"]),
  note: z.string().trim().max(800).default(""),
})

export async function adminDecideRecruiter(input: z.input<typeof recruiterDecisionSchema>): Promise<{ ok: true } | Fail> {
  const admin = await requireAdmin()
  if (!admin) return denied
  const parsed = recruiterDecisionSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Check the form." }
  const { id, status, note } = parsed.data
  if (status === "rejected" && note.length < 5) return { ok: false, error: "Write a short reason for declining." }
  const db = getSupabase()!
  const at = new Date().toISOString()
  const { data, error } = await db
    .from("recruiter_leads")
    .update({ status, decision_note: note || null, decided_at: at, decided_by: admin.email, updated_at: at })
    .eq("id", id)
    .select("name, work_email, company_name, credits")
    .maybeSingle()
  if (error || !data) return { ok: false, error: error?.message ?? "Not found." }
  // Early access: the first approval comes with free unlock credits
  if (status === "verified") {
    const granted = await db.from("credit_ledger").select("id", { count: "exact", head: true }).eq("recruiter_lead_id", id).eq("reason", "early-access")
    if (!granted.error && (granted.count ?? 0) === 0) {
      await db.rpc("add_credits", { p_recruiter: id, p_delta: EARLY_ACCESS_CREDITS, p_reason: "early-access", p_by: admin.email })
    }
  }
  const first = data.name.split(" ")[0]
  await sendEmail(
    data.work_email,
    status === "verified" ? "Your InvOnly recruiter access is ready" : "About your InvOnly recruiter access",
    status === "verified"
      ? {
          heading: `${first}, ${data.company_name} is verified.`,
          lines: [
            "You can now post jobs for free and search the pool. Every candidate you see is reviewed and wants roles like yours.",
            `Early access includes ${EARLY_ACCESS_CREDITS} free credits to unlock people who haven’t applied. People who apply to your jobs come with their contact details, no credit needed.`,
            ...(note ? [note] : []),
          ],
          cta: { label: "Start searching", href: `${siteUrl()}/login` },
        }
      : { heading: `${first}, we couldn’t verify ${data.company_name}`, lines: [note] }
  ).catch(() => {})
  return { ok: true }
}

const creditSchema = z.object({ id: z.uuid(), delta: z.number().int().min(-1000).max(1000), reason: z.string().trim().max(120).default("admin") })

export async function adminAddCredits(input: z.input<typeof creditSchema>): Promise<{ ok: true; credits: number } | Fail> {
  const admin = await requireAdmin()
  if (!admin) return denied
  const p = creditSchema.safeParse(input)
  if (!p.success || p.data.delta === 0) return { ok: false, error: "Enter a whole number of credits." }
  const res = await getSupabase()!.rpc("add_credits", { p_recruiter: p.data.id, p_delta: p.data.delta, p_reason: p.data.reason || "admin", p_by: admin.email })
  if (res.error || res.data === null) return { ok: false, error: res.error?.message ?? "Not found." }
  return { ok: true, credits: res.data as number }
}

export type AdminJobRow = {
  id: string
  slug: string
  title: string
  company_name: string
  confidential: boolean
  status: "live" | "closed"
  views: number
  created_at: string
  expires_at: string
  posted_by: string | null
  applicants: number
}

export async function adminListJobs(): Promise<{ ok: true; rows: AdminJobRow[] } | Fail> {
  if (!(await requireAdmin())) return denied
  const db = getSupabase()!
  const { data, error } = await db
    .from("jobs")
    .select("id, slug, title, company_name, confidential, status, views, created_at, expires_at, posted_by, job_applications ( id )")
    .order("created_at", { ascending: false })
    .limit(300)
  if (error) return { ok: false, error: error.message }
  return {
    ok: true,
    rows: (data as unknown as (Omit<AdminJobRow, "applicants"> & { job_applications: { id: string }[] | null })[]).map(({ job_applications, ...r }) => ({
      ...r,
      applicants: job_applications?.length ?? 0,
    })),
  }
}

export async function adminCloseJob(id: string): Promise<{ ok: true } | Fail> {
  if (!(await requireAdmin())) return denied
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Not found." }
  const at = new Date().toISOString()
  const { error } = await getSupabase()!.from("jobs").update({ status: "closed", closed_at: at, updated_at: at }).eq("id", id)
  if (error) return { ok: false, error: error.message }
  updateTag("jobs")
  return { ok: true }
}
