"use server"

import { updateTag } from "next/cache"
import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { mode, siteUrl } from "@/lib/server/env"
import { logError } from "@/lib/server/alert"
import { sendEmail } from "@/lib/server/email"
import { alertTelegram } from "@/lib/server/telegram"
import { currentCandidate, currentRecruiter } from "@/lib/server/people"
import { notifyRecruiterOfApplicant } from "@/lib/server/notify"
import { JOB_COLS, LEAD_RECORD_COLS, listLiveJobs, rowToJob, toRecord, type JobRow, type LeadForRecord } from "@/lib/server/jobs"
import { jobInputSchema } from "@/lib/schemas/job"
import { applicantFit, applicationStatusLabels, JOB_DAYS, slugFor } from "@/lib/jobs"
import { stageLabels } from "@/lib/format-labels"
import type { ApplicationStatus, Job, JobInput, MyApplication, MyJob } from "@/types/job"
import type { CandidateRecord } from "@/types/candidate"
import { aiEnabled, draftJob, type JobDraft } from "@/lib/server/ai"

/**
 * Jobs. Recruiters post and manage their own; candidates apply, save or
 * pass. Every call works out who is asking from the session.
 */
type Fail = { ok: false; error: string }
const fail = (error: string): Fail => ({ ok: false, error })
const OFF: Fail = fail("Jobs need sign-in, which isn’t switched on here.")
const NOT_RECRUITER: Fail = fail("Please sign in with verified recruiter access.")
const NOT_CANDIDATE: Fail = fail("Please sign in to your InvOnly account.")
const uuid = z.uuid()
const DAY = 86_400_000

function missingTables(error: { message?: string; code?: string } | null) {
  return !!error && (error.code === "42P01" || error.code === "PGRST205" || /relation .* does not exist|Could not find the table/i.test(error.message ?? ""))
}
const notReady = fail("Jobs are being switched on. Please try again in a few minutes.")

/* ---------------- Recruiter: post and manage jobs ---------------- */

export async function myJobs(): Promise<{ ok: true; jobs: MyJob[]; credits: number; admin: boolean } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  const db = getSupabase()!
  const { data, error } = await db.from("jobs").select(JOB_COLS).eq("recruiter_lead_id", me.lead.id).order("created_at", { ascending: false })
  if (error) return missingTables(error) ? notReady : fail("We couldn’t load your jobs.")
  const rows = data as JobRow[]
  const counts = new Map<string, { applicants: number; fresh: number; held: number }>()
  if (rows.length) {
    const apps = await db
      .from("job_applications")
      .select("job_id, status, candidate_leads ( decision )")
      .in("job_id", rows.map((r) => r.id))
      .neq("status", "withdrawn")
    for (const a of (apps.data ?? []) as unknown as { job_id: string; status: ApplicationStatus; candidate_leads: { decision: string | null } | null }[]) {
      const c = counts.get(a.job_id) ?? { applicants: 0, fresh: 0, held: 0 }
      if (a.candidate_leads?.decision === "accepted") {
        c.applicants++
        if (a.status === "applied") c.fresh++
      } else if (!a.candidate_leads?.decision) c.held++
      counts.set(a.job_id, c)
    }
  }
  return {
    ok: true,
    admin: me.admin,
    credits: me.lead.credits,
    jobs: rows.map((r) => {
      const c = counts.get(r.id) ?? { applicants: 0, fresh: 0, held: 0 }
      return { ...rowToJob(r, { reveal: true }), views: r.views, applicants: c.applicants, newApplicants: c.fresh, held: c.held }
    }),
  }
}

export async function saveJob(input: JobInput, id?: string): Promise<{ ok: true; id: string; slug: string } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  const parsed = jobInputSchema.safeParse(input)
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the job details.")
  const v = parsed.data
  const db = getSupabase()!

  // Recruiters post for their own company; the InvOnly team may post for any
  const c = me.lead.company
  const forOther = me.admin && v.companyName && v.companyName.trim().toLowerCase() !== c.name.toLowerCase()
  const company = forOther
    ? { name: v.companyName!.trim(), domain: v.companyDomain || null, sector: v.companySector || "", stage: v.companyStage || "growth" }
    : { name: c.name, domain: c.domain || null, sector: c.sector, stage: c.stage }
  const fields = {
    company_name: company.name,
    company_domain: company.domain,
    company: { sector: company.sector, stage: company.stage, stageLabel: stageLabels[company.stage], size: forOther ? "" : c.size },
    confidential: v.confidential,
    title: v.title,
    function: v.function,
    experience_min: v.experienceMin,
    experience_max: v.experienceMax,
    locations: v.locations,
    work_mode: v.workMode,
    pay_min: v.payMin,
    pay_max: v.payMax,
    job_type: v.jobType,
    description: v.description,
    skills: v.skills,
    updated_at: new Date().toISOString(),
  }

  if (id) {
    if (!uuid.safeParse(id).success) return fail("That job doesn’t exist.")
    const { data, error } = await db.from("jobs").update(fields).eq("id", id).eq("recruiter_lead_id", me.lead.id).select("id, slug").maybeSingle()
    if (error) return missingTables(error) ? notReady : fail("We couldn’t save the job. Please try again.")
    if (!data) return fail("That job doesn’t exist.")
    updateTag("jobs")
    return { ok: true, id: data.id, slug: data.slug }
  }

  // A little brake on runaway posting
  const recent = await db
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .eq("recruiter_lead_id", me.lead.id)
    .gte("created_at", new Date(Date.now() - DAY).toISOString())
  if (recent.error && missingTables(recent.error)) return notReady
  if (!me.admin && (recent.count ?? 0) >= 20) return fail("That’s 20 jobs today. Write to us if you need to post more.")

  const newId = crypto.randomUUID()
  const slug = slugFor(v.title, v.confidential ? "confidential" : company.name, newId)
  const { error } = await db.from("jobs").insert({
    id: newId,
    slug,
    recruiter_lead_id: me.lead.id,
    posted_by: me.account.email,
    ...fields,
    status: "live",
    expires_at: new Date(Date.now() + JOB_DAYS * DAY).toISOString(),
  })
  if (error) {
    if (missingTables(error)) return notReady
    logError("jobs", `Couldn’t post a job: ${error.message}`)
    return fail("We couldn’t post the job. Please try again.")
  }
  updateTag("jobs")
  alertTelegram(
    "💼 New job posted",
    [
      ["Role", v.title],
      ["Company", `${company.name}${v.confidential ? " (confidential)" : ""}`],
      ["Pay", `₹${v.payMin}–${v.payMax} L`],
      ["Posted by", `${me.lead.name} · ${me.account.email}`],
    ],
    `/jobs/${slug}`
  )
  return { ok: true, id: newId, slug }
}

async function ownJob(id: string) {
  const me = await currentRecruiter()
  if (!me || !uuid.safeParse(id).success) return null
  const { data } = await getSupabase()!.from("jobs").select(JOB_COLS).eq("id", id).eq("recruiter_lead_id", me.lead.id).maybeSingle()
  return data ? { me, row: data as JobRow } : null
}

export async function getMyJob(id: string): Promise<{ ok: true; job: Job; views: number } | Fail> {
  if (mode() !== "live") return OFF
  const own = await ownJob(id)
  if (!own) return fail("That job doesn’t exist, or belongs to another account.")
  return { ok: true, job: rowToJob(own.row, { reveal: true }), views: own.row.views }
}

export async function setJobStatus(id: string, status: "live" | "closed"): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const own = await ownJob(id)
  if (!own) return fail("That job doesn’t exist.")
  const now = new Date()
  const reopen = status === "live"
  const { error } = await getSupabase()!
    .from("jobs")
    .update({
      status,
      updated_at: now.toISOString(),
      closed_at: reopen ? null : now.toISOString(),
      // Reopening (or renewing) gives the job another 30 days
      ...(reopen ? { expires_at: new Date(now.getTime() + JOB_DAYS * DAY).toISOString() } : {}),
    })
    .eq("id", id)
  if (error) return fail("We couldn’t update the job.")
  updateTag("jobs")
  return { ok: true }
}

export type Applicant = {
  id: string
  status: ApplicationStatus
  note: string
  message: string
  createdAt: string
  record: CandidateRecord
  fit: { points: string[]; gaps: string[] }
}

export async function jobApplicants(jobId: string): Promise<{ ok: true; applicants: Applicant[]; held: number } | Fail> {
  if (mode() !== "live") return OFF
  const own = await ownJob(jobId)
  if (!own) return fail("That job doesn’t exist.")
  const job = rowToJob(own.row, { reveal: true })
  const { data, error } = await getSupabase()!
    .from("job_applications")
    .select(`id, status, note, message, created_at, candidate_leads ( ${LEAD_RECORD_COLS} )`)
    .eq("job_id", jobId)
    .neq("status", "withdrawn")
    .order("created_at", { ascending: false })
  if (error) return fail("We couldn’t load applicants.")
  type Row = { id: string; status: ApplicationStatus; note: string | null; message: string | null; created_at: string; candidate_leads: LeadForRecord | null }
  let held = 0
  const applicants: Applicant[] = []
  for (const a of data as unknown as Row[]) {
    const l = a.candidate_leads
    if (!l) continue
    // Only people InvOnly accepted reach recruiters; the rest wait for review
    if (l.decision !== "accepted") {
      if (!l.decision) held++
      continue
    }
    const record = toRecord(l, true)
    applicants.push({ id: a.id, status: a.status, note: a.note ?? "", message: a.message ?? "", createdAt: a.created_at, record, fit: applicantFit(job, record.profile) })
  }
  return { ok: true, applicants, held }
}

const appUpdate = z.object({
  status: z.enum(["viewed", "shortlisted", "interviewing", "offer", "hired", "not_selected"]).optional(),
  note: z.string().max(2000).optional(),
})

const CANDIDATE_NEWS: Partial<Record<ApplicationStatus, (role: string, company: string) => [string, string]>> = {
  shortlisted: (r, c) => [`You’re shortlisted at ${c}`, `${c} shortlisted you for ${r}. Expect them to reach out by email or phone soon.`],
  interviewing: (r, c) => [`Interviews with ${c}`, `${c} moved your application for ${r} to interviews.`],
  offer: (r, c) => [`An offer from ${c}`, `${c} marked your application for ${r} as offer stage. Congratulations!`],
  hired: (r, c) => [`You’re hired at ${c}`, `${c} marked you as hired for ${r}. Congratulations from all of us at InvOnly.`],
  not_selected: (r, c) => [`An update from ${c}`, `${c} has decided not to move ahead with your application for ${r}. Other roles are waiting for you on InvOnly.`],
}

/** Move an applicant along, or keep a private note. Viewing marks "viewed". */
export async function updateApplication(appId: string, patch: z.input<typeof appUpdate>): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  const p = appUpdate.safeParse(patch)
  if (!p.success || !uuid.safeParse(appId).success) return fail("Please check and try again.")
  const db = getSupabase()!
  const { data: app } = await db
    .from("job_applications")
    .select("id, status, jobs ( id, title, company_name, confidential, recruiter_lead_id ), candidate_leads ( name, email, decision )")
    .eq("id", appId)
    .maybeSingle()
  const a = app as unknown as {
    status: ApplicationStatus
    jobs: { title: string; company_name: string; recruiter_lead_id: string } | null
    candidate_leads: { name: string; email: string; decision: string | null } | null
  } | null
  if (!a || a.jobs?.recruiter_lead_id !== me.lead.id || a.candidate_leads?.decision !== "accepted") return fail("That application doesn’t exist.")
  const next = p.data.status
  // "Viewed" only replaces "applied"; it never moves someone backwards
  if (next === "viewed" && a.status !== "applied") return { ok: true }
  const { error } = await db
    .from("job_applications")
    .update({ ...(next ? { status: next } : {}), ...(p.data.note !== undefined ? { note: p.data.note } : {}), updated_at: new Date().toISOString() })
    .eq("id", appId)
  if (error) return fail("We couldn’t save that.")
  const news = next && next !== a.status ? CANDIDATE_NEWS[next] : undefined
  if (news && a.candidate_leads && a.jobs) {
    const [subject, line] = news(a.jobs.title, a.jobs.company_name)
    await sendEmail(a.candidate_leads.email, subject, {
      heading: subject,
      lines: [line, `Status: ${applicationStatusLabels[next!]}.`],
      cta: { label: "See your applications", href: `${siteUrl()}/applications` },
    }).catch(() => {})
  }
  return { ok: true }
}

/* ---------------- Candidates: find, save and apply ---------------- */

export type JobsForMe = {
  jobs: Job[]
  reactions: Record<string, "saved" | "dismissed">
  applications: MyApplication[]
  accepted: boolean
}

export async function jobsForMe(): Promise<({ ok: true } & JobsForMe) | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentCandidate()
  if (!me) return NOT_CANDIDATE
  const db = getSupabase()!
  const [jobs, reactions, apps] = await Promise.all([
    listLiveJobs(),
    db.from("job_reactions").select("job_id, kind").eq("candidate_lead_id", me.lead.id),
    db
      .from("job_applications")
      .select(`id, status, created_at, updated_at, jobs ( ${JOB_COLS} )`)
      .eq("candidate_lead_id", me.lead.id)
      .order("created_at", { ascending: false }),
  ])
  if (apps.error && missingTables(apps.error)) return notReady
  const accepted = me.lead.decision === "accepted"
  type AppRow = { id: string; status: ApplicationStatus; created_at: string; updated_at: string; jobs: JobRow | null }
  return {
    ok: true,
    jobs,
    accepted,
    reactions: Object.fromEntries(((reactions.data ?? []) as { job_id: string; kind: "saved" | "dismissed" }[]).map((r) => [r.job_id, r.kind])),
    applications: ((apps.data ?? []) as unknown as AppRow[])
      .filter((a) => a.jobs)
      .map((a) => ({ id: a.id, status: a.status, createdAt: a.created_at, updatedAt: a.updated_at, job: rowToJob(a.jobs!), visible: accepted })),
  }
}

const applySchema = z.object({ job: z.string().min(3).max(120), message: z.string().trim().max(600).optional() })

/**
 * Apply to a job (by id or address). People still in review can apply; the
 * recruiter sees it once they're accepted.
 */
export async function applyToJob(job: string, message?: string): Promise<{ ok: true; visible: boolean; already: boolean } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentCandidate()
  if (!me) return NOT_CANDIDATE
  const p = applySchema.safeParse({ job, message })
  if (!p.success) return fail("That job doesn’t exist.")
  const db = getSupabase()!
  const key = uuid.safeParse(p.data.job).success ? "id" : "slug"
  const { data: row, error } = await db.from("jobs").select(JOB_COLS).eq(key, p.data.job).maybeSingle()
  if (error && missingTables(error)) return notReady
  if (!row) return fail("That job doesn’t exist.")
  const j = row as JobRow
  if (j.status !== "live" || new Date(j.expires_at).getTime() <= Date.now()) return fail("This job has closed.")

  const existing = await db.from("job_applications").select("id, status").eq("job_id", j.id).eq("candidate_lead_id", me.lead.id).maybeSingle()
  const visible = me.lead.decision === "accepted"
  if (existing.data && existing.data.status !== "withdrawn") return { ok: true, visible, already: true }
  const at = new Date().toISOString()
  const write = existing.data
    ? await db.from("job_applications").update({ status: "applied", message: p.data.message || null, updated_at: at }).eq("id", existing.data.id)
    : await db.from("job_applications").insert({ job_id: j.id, candidate_lead_id: me.lead.id, message: p.data.message || null })
  if (write.error) {
    logError("jobs", `Couldn’t save an application: ${write.error.message}`)
    return fail("We couldn’t send your application. Please try again.")
  }
  await db.from("job_reactions").delete().eq("candidate_lead_id", me.lead.id).eq("job_id", j.id)

  alertTelegram(
    visible ? "📨 New application" : "📨 Application (held until review)",
    [
      ["Candidate", me.lead.name],
      ["Job", `${j.title} · ${j.company_name}`],
    ],
    visible ? `/jobs/${j.slug}` : `/admin/candidates/${me.lead.id}`
  )
  if (visible) await notifyRecruiterOfApplicant(j, me.lead.name)
  return { ok: true, visible, already: false }
}

export async function withdrawApplication(appId: string): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentCandidate()
  if (!me || !uuid.safeParse(appId).success) return NOT_CANDIDATE
  const { error } = await getSupabase()!
    .from("job_applications")
    .update({ status: "withdrawn", updated_at: new Date().toISOString() })
    .eq("id", appId)
    .eq("candidate_lead_id", me.lead.id)
  return error ? fail("We couldn’t withdraw it. Please try again.") : { ok: true }
}

const reasons = ["pay", "location", "role", "company", "seniority", "other"] as const

export async function reactToJob(jobId: string, kind: "saved" | "dismissed" | null, reason?: (typeof reasons)[number]): Promise<{ ok: true } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentCandidate()
  if (!me) return NOT_CANDIDATE
  if (!uuid.safeParse(jobId).success || (reason && !reasons.includes(reason))) return fail("Please try again.")
  const db = getSupabase()!
  const res = kind
    ? await db
        .from("job_reactions")
        .upsert({ candidate_lead_id: me.lead.id, job_id: jobId, kind, reason: reason ?? null, created_at: new Date().toISOString() }, { onConflict: "candidate_lead_id,job_id" })
    : await db.from("job_reactions").delete().eq("candidate_lead_id", me.lead.id).eq("job_id", jobId)
  return res.error ? fail("We couldn’t save that.") : { ok: true }
}

/** Count a visit to a public job page (best effort) */
export async function countJobView(jobId: string): Promise<void> {
  if (mode() === "demo" || !uuid.safeParse(jobId).success) return
  await getSupabase()!.rpc("bump_job_views", { p_job: jobId })
}

/** What the apply box on a public job page should offer this visitor */
export async function applyState(jobId: string): Promise<
  | { kind: "signed-out" }
  | { kind: "recruiter" }
  | { kind: "candidate"; accepted: boolean; submitted: boolean; application: { id: string; status: ApplicationStatus } | null }
> {
  if (mode() !== "live") return { kind: "signed-out" }
  const me = await currentCandidate()
  if (!me) {
    const rec = await currentRecruiter({ verified: false })
    return rec ? { kind: "recruiter" } : { kind: "signed-out" }
  }
  let application: { id: string; status: ApplicationStatus } | null = null
  if (uuid.safeParse(jobId).success) {
    const { data } = await getSupabase()!
      .from("job_applications")
      .select("id, status")
      .eq("job_id", jobId)
      .eq("candidate_lead_id", me.lead.id)
      .maybeSingle()
    application = data && data.status !== "withdrawn" ? (data as { id: string; status: ApplicationStatus }) : null
  }
  return { kind: "candidate", accepted: me.lead.decision === "accepted", submitted: !!me.lead.submitted_at, application }
}

/* ---------------- AI help for recruiters (off until a key with credits is set) ---------------- */

export async function jobAiAvailable(): Promise<boolean> {
  return mode() === "live" && aiEnabled()
}

export async function draftJobFromText(text: string): Promise<{ ok: true; draft: JobDraft } | Fail> {
  if (mode() !== "live") return OFF
  const me = await currentRecruiter()
  if (!me) return NOT_RECRUITER
  if (!aiEnabled()) return fail("Autofill isn’t switched on yet.")
  const clean = text.trim().slice(0, 12_000)
  if (clean.length < 80) return fail("Paste the full job description (a few paragraphs).")
  const draft = await draftJob(clean)
  if (!draft) return fail("We couldn’t read that. Please fill the form in yourself.")
  return { ok: true, draft: { ...draft, skills: draft.skills.slice(0, 12), locations: draft.locations.slice(0, 8) } }
}
