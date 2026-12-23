"use server"

import { updateTag } from "next/cache"
import { z } from "zod"
import { getSupabase } from "@/lib/supabase/server"
import { mode, isAdminEmail } from "@/lib/server/env"
import { accountFor, confirmCode, currentAccount, endSession, issueCode, startSession, type Account } from "@/lib/server/auth"
import { signedOut, type Me } from "@/lib/account/types"
import { signupSchema, type SignupInput } from "@/lib/leads/schemas"
import { checkVerificationEmail, isPersonalDomain, type Decision } from "@/lib/review"
import { DISPOSABLE_MESSAGE, isDisposableEmail } from "@/lib/disposable"
import { STEPS, stepHref } from "@/lib/onboarding/steps"
import type { Company } from "@/types/recruiter"
import { logError } from "@/lib/server/alert"
import { alertTelegram } from "@/lib/server/telegram"
import type { JobFunction } from "@/types/profile"
import { checkHuman, HUMAN_CHECK_FAILED } from "@/lib/server/turnstile"
import { recruiterFor } from "@/lib/server/people"

/**
 * Accounts and sign-in. Every function works out what it can do from the
 * server's keys: without email ("leads" mode) or a database ("demo" mode)
 * it says so, and the page falls back to the demo flow.
 */

const emailSchema = z.email().max(200)
const ROLE_CLASH_CANDIDATE =
  "This email already has a candidate account. Recruiter access needs a different company email, so the two never mix."
const ROLE_CLASH_RECRUITER =
  "This email is set up for recruiter access. To apply as a candidate, use your personal email instead."
const codeSchema = z.string().trim().regex(/^\d{6}$/)

type Fail = { ok: false; error: string }
const fail = (error: string): Fail => ({ ok: false, error })

/** An email as an exact, case-blind ILIKE pattern: "_" and "%" are wildcards otherwise */
const exactly = (email: string) => email.replace(/[\\%_]/g, (c) => "\\" + c)

/* ---------------- Who’s signed in ---------------- */

type LeadRow = {
  id: string
  name: string
  email: string
  phone: string | null
  path: "invite" | "apply" | null
  invite_code: string | null
  experience: string | null
  discipline: string | null
  location: string | null
  completed_steps: string[]
  submitted_at: string | null
  verified_at: string | null
  verified_email: string | null
  verification_kind: "work" | "college" | null
  decision: Decision | null
  decision_note: string | null
  decided_at: string | null
  member_no: number | null
}

/** The candidate lead for an account, linking an earlier lead with the same email if there is one */
async function candidateLeadFor(account: Account): Promise<LeadRow | null> {
  const db = getSupabase()!
  const cols =
    "id, name, email, phone, path, invite_code, experience, discipline, location, completed_steps, submitted_at, verified_at, verified_email, verification_kind, decision, decision_note, decided_at, member_no"
  const own = await db.from("candidate_leads").select(cols).eq("account_id", account.id).maybeSingle()
  if (own.data) return own.data as LeadRow
  const earlier = await db
    .from("candidate_leads")
    .select(cols)
    .ilike("email", exactly(account.email))
    .is("account_id", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!earlier.data) return null
  await db.from("candidate_leads").update({ account_id: account.id }).eq("id", (earlier.data as LeadRow).id)
  return earlier.data as LeadRow
}

async function recruiterLeadFor(account: Account) {
  const db = getSupabase()!
  const cols = "id, name, title, work_email, hires_for, company, status, decision_note, created_at"
  const own = await db
    .from("recruiter_leads")
    .select(cols)
    .eq("account_id", account.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (own.data) return own.data
  const earlier = await db
    .from("recruiter_leads")
    .select(cols)
    .ilike("work_email", exactly(account.email))
    .is("account_id", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!earlier.data) return null
  await db.from("recruiter_leads").update({ account_id: account.id }).eq("id", earlier.data.id)
  return earlier.data
}

export async function getMe(): Promise<Me> {
  const m = mode()
  if (m === "demo") return signedOut(m)
  const account = await currentAccount()
  if (!account) return signedOut(m)
  const db = getSupabase()!
  // Admins post jobs as the InvOnly team: make sure that access exists
  if (isAdminEmail(account.email)) await recruiterFor(account)

  const [lead, rec] = await Promise.all([candidateLeadFor(account), recruiterLeadFor(account)])
  let profile: Record<string, unknown> | null = null
  if (lead) {
    const p = await db.from("candidate_profiles").select("profile").eq("lead_id", lead.id).maybeSingle()
    profile = (p.data?.profile as Record<string, unknown> | undefined) ?? null
  }

  return {
    mode: m,
    signedIn: true,
    email: account.email,
    isAdmin: isAdminEmail(account.email),
    candidate: lead && {
      leadId: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? "",
      path: lead.path,
      inviteCode: lead.invite_code,
      answers: {
        experience: (lead.experience ?? undefined) as never,
        discipline: (lead.discipline ?? undefined) as never,
        location: (lead.location ?? undefined) as never,
      },
      profile,
      completedSteps: lead.completed_steps ?? [],
      submittedAt: lead.submitted_at,
      verification:
        lead.verified_at && lead.verified_email && lead.verification_kind
          ? { kind: lead.verification_kind, domain: lead.verified_email.split("@")[1] ?? "", verifiedAt: lead.verified_at }
          : null,
      decision: lead.decision,
      decisionNote: lead.decision_note,
      decidedAt: lead.decided_at,
      memberNo: lead.member_no,
    },
    recruiter: rec && {
      leadId: rec.id,
      name: rec.name,
      title: rec.title ?? "",
      email: rec.work_email,
      hiresFor: (rec.hires_for ?? []) as JobFunction[],
      company: rec.company as Company,
      status: rec.status,
      decisionNote: rec.decision_note,
      submittedAt: rec.created_at,
    },
  }
}

/** Where to send someone right after they sign in */
async function destinationFor(account: Account): Promise<string> {
  if (isAdminEmail(account.email)) return "/admin"
  const lead = await candidateLeadFor(account)
  if (lead) {
    if (lead.decision === "accepted") return "/home"
    if (lead.decision) return lead.decision === "waitlist" ? "/decision/waitlist" : "/decision/not-now"
    if (lead.submitted_at) return lead.verified_at ? "/review" : "/verify"
    // Older profiles finished the long form; those sections cover the new screens
    const done = new Set(lead.completed_steps ?? [])
    if (done.has("employment")) done.add("work")
    if (done.has("preferences")) done.add("goals")
    const next = STEPS.find((s) => !done.has(s.id))
    return next ? stepHref(next.id) : "/verify"
  }
  if (await recruiterLeadFor(account)) return "/r/search"
  return "/join"
}

export async function signOut(): Promise<{ ok: true }> {
  await endSession()
  return { ok: true }
}

/**
 * Delete everything we hold about the signed-in person: their application,
 * profile, CV file, recruiter requests, codes, sessions and the account.
 */
export async function deleteMyAccount(): Promise<{ ok: true; live: boolean } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const account = await currentAccount()
  if (!account) return fail("Please sign in again.")
  const db = getSupabase()!
  const leads = await db.from("candidate_leads").select("id, cv_path").eq("account_id", account.id)
  const ids = (leads.data ?? []).map((l) => l.id as string)
  if (ids.length) {
    // Every CV file under each application, not just the current one
    for (const id of ids) {
      const files = await db.storage.from("cvs").list(id)
      const paths = (files.data ?? []).map((f) => `${id}/${f.name}`)
      if (paths.length) await db.storage.from("cvs").remove(paths)
    }
    const del = await db.from("candidate_leads").delete().in("id", ids)
    if (del.error) return fail("We couldn’t delete your profile. Please try again, or email us.")
  }
  // A recruiter's jobs stop taking applications before their access goes
  const recs = await db.from("recruiter_leads").select("id").eq("account_id", account.id)
  const recIds = (recs.data ?? []).map((r) => r.id as string)
  if (recIds.length) {
    const at = new Date().toISOString()
    await db.from("jobs").update({ status: "closed", closed_at: at, updated_at: at }).in("recruiter_lead_id", recIds).eq("status", "live")
    updateTag("jobs")
  }
  await db.from("recruiter_leads").delete().eq("account_id", account.id)
  await db.from("auth_codes").delete().eq("email", account.email)
  await endSession()
  const gone = await db.from("accounts").delete().eq("id", account.id)
  if (gone.error) return fail("We couldn’t delete your account. Please email us.")
  return { ok: true, live: true }
}

/* ---------------- Sign-in (any account) ---------------- */

export async function requestSignInCode(email: string, human?: string): Promise<{ ok: true; live: boolean } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const parsed = emailSchema.safeParse(email)
  if (!parsed.success) return fail("Enter a valid email address.")
  if (isDisposableEmail(parsed.data)) return fail(DISPOSABLE_MESSAGE)
  if (!(await checkHuman(human))) return fail(HUMAN_CHECK_FAILED)
  const sent = await issueCode(parsed.data, "signin")
  return sent.ok ? { ok: true, live: true } : sent
}

export async function confirmSignIn(email: string, code: string): Promise<{ ok: true; next: string } | Fail> {
  if (mode() !== "live") return fail("Sign-in isn’t available right now.")
  const e = emailSchema.safeParse(email)
  const c = codeSchema.safeParse(code)
  if (!e.success || !c.success) return fail("Enter the 6-digit code from the email.")
  const checked = await confirmCode(e.data, "signin", c.data)
  if (!checked.ok) return checked
  const account = await accountFor(e.data)
  if (!account) return fail("Something went wrong. Please try again.")
  await startSession(account)
  const next = await destinationFor(account)
  // No application or recruiter access yet: help them start one, email filled in
  if (next === "/join") return { ok: true, next: `/join?email=${encodeURIComponent(account.email)}&new=1` }
  return { ok: true, next }
}

/* ---------------- Candidate sign-up ---------------- */

/** Step 1: hold the details and email a code. `live: false` means use the demo flow. */
export async function startCandidateSignup(input: SignupInput, human?: string): Promise<{ ok: true; live: boolean } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const parsed = signupSchema.safeParse(input)
  if (!parsed.success) return fail("Please check your details and try again.")
  if (parsed.data.website) return { ok: true, live: true } // spam trap: pretend, send nothing
  if (isDisposableEmail(parsed.data.email)) return fail(DISPOSABLE_MESSAGE)
  if (!(await checkHuman(human))) return fail(HUMAN_CHECK_FAILED)
  const { website: _trap, ...details } = parsed.data
  void _trap
  const sent = await issueCode(details.email, "signin", { signup: details })
  return sent.ok ? { ok: true, live: true } : sent
}

/** Step 2: confirm the code, create the account and lead, and sign in */
export async function completeCandidateSignup(
  email: string,
  code: string
): Promise<{ ok: true; leadId: string; next: string; existing?: boolean } | Fail> {
  if (mode() !== "live") return fail("Sign-up isn’t available right now.")
  const e = emailSchema.safeParse(email)
  const c = codeSchema.safeParse(code)
  if (!e.success || !c.success) return fail("Enter the 6-digit code from the email.")
  const checked = await confirmCode(e.data, "signin", c.data)
  if (!checked.ok) return checked
  const account = await accountFor(e.data)
  if (!account) return fail("Something went wrong. Please try again.")

  // Already applied with this email: sign them in and pick up where they left off
  const existing = await candidateLeadFor(account)
  if (existing) {
    await startSession(account)
    return { ok: true, leadId: existing.id, next: await destinationFor(account), existing: true }
  }
  // One email, one role: a recruiter's company email can't also be a candidate
  if (!isAdminEmail(account.email) && (await recruiterLeadFor(account))) return fail(ROLE_CLASH_RECRUITER)
  await startSession(account)

  const details = signupSchema.safeParse((checked.payload as { signup?: unknown }).signup)
  if (!details.success) return fail("Your sign-up details expired. Please fill in the form again.")
  const v = details.data
  const leadId = crypto.randomUUID()
  const { error } = await getSupabase()!
    .from("candidate_leads")
    .insert({
      id: leadId,
      account_id: account.id,
      name: v.name,
      email: account.email,
      phone: v.phone || null,
      path: v.path,
      invite_code: v.inviteCode || null,
      experience: v.answers.experience ?? null,
      discipline: v.answers.discipline ?? null,
      location: v.answers.location ?? null,
      source: v.source,
    })
  if (error) {
    logError("sign-up", `Couldn’t save a new candidate: ${error.message}`)
    return fail("We couldn’t save your account. Please try again.")
  }
  // Count the invite and remember who referred them; an invalid code changes nothing
  let referrer: string | null = null
  if (v.path === "invite" && v.inviteCode) {
    const used = await getSupabase()!.rpc("use_invite_code", { p_code: v.inviteCode.toUpperCase(), p_lead: leadId })
    if (used.error) logError("invites", `Couldn’t count an invite code: ${used.error.message}`)
    const ref = await getSupabase()!
      .from("candidate_leads")
      .select("referrer:candidate_leads!candidate_leads_referred_by_lead_id_fkey(name)")
      .eq("id", leadId)
      .maybeSingle()
    const r = ref.data?.referrer as { name?: string } | { name?: string }[] | null | undefined
    referrer = (Array.isArray(r) ? r[0]?.name : r?.name) ?? (used.data ? "InvOnly team" : null)
  }
  const src = v.source as Record<string, string | undefined> | undefined
  alertTelegram(
    "🟢 New candidate sign-up",
    [
      ["Name", v.name],
      ["Email", account.email],
      ["Phone", v.phone],
      ["Joined via", v.path === "invite" ? `invite ${v.inviteCode?.toUpperCase() ?? ""}` : "applied without invite"],
      ["Referred by", referrer],
      ["Experience", v.answers.experience],
      ["Discipline", v.answers.discipline],
      ["Open to", v.answers.location],
      ["Source", [src?.utm_source, src?.utm_campaign, src?.referrer].filter(Boolean).join(" · ") || null],
    ],
    `/admin/candidates/${leadId}`
  )
  return { ok: true, leadId, next: "/onboarding/work" }
}

/* ---------------- Candidate work / college email ---------------- */

export async function requestWorkEmailCode(email: string, kind: "work" | "college"): Promise<{ ok: true; live: boolean } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const account = await currentAccount()
  if (!account) return fail("Please sign in again.")
  const check = checkVerificationEmail(email, kind)
  if (!check.ok) return fail(check.error)
  const sent = await issueCode(email, "work_email", { accountId: account.id, kind })
  return sent.ok ? { ok: true, live: true } : sent
}

export async function confirmWorkEmail(email: string, code: string): Promise<{ ok: true; kind: "work" | "college"; domain: string } | Fail> {
  if (mode() !== "live") return fail("Verification isn’t available right now.")
  const account = await currentAccount()
  if (!account) return fail("Please sign in again.")
  const c = codeSchema.safeParse(code)
  if (!c.success) return fail("Enter all six digits.")
  const checked = await confirmCode(email, "work_email", c.data)
  if (!checked.ok) return checked
  const payload = checked.payload as { accountId?: string; kind?: "work" | "college" }
  if (payload.accountId !== account.id || !payload.kind) return fail("That code was for a different account.")
  const lead = await candidateLeadFor(account)
  if (!lead) return fail("We couldn’t find your application.")

  const at = new Date().toISOString()
  const db = getSupabase()!
  const { error } = await db
    .from("candidate_leads")
    .update({ verified_at: at, verified_email: email.trim().toLowerCase(), verification_kind: payload.kind, updated_at: at })
    .eq("id", lead.id)
  if (error) return fail("We couldn’t save that. Please try again.")
  await db.from("candidate_leads").update({ status: "verified" }).eq("id", lead.id).in("status", ["signed_up", "onboarding", "submitted"])
  const domain = email.trim().toLowerCase().split("@")[1] ?? ""
  alertTelegram("✅ Email verified", [["Name", lead.name as string], ["Verified with", `${payload.kind} email @${domain}`]], `/admin/candidates/${lead.id}`)
  return { ok: true, kind: payload.kind, domain }
}

/**
 * Admins can mark their own application verified, to test the review flow
 * before emails reach work addresses. Never available to anyone else.
 */
export async function adminSkipVerification(): Promise<{ ok: true; kind: "work"; domain: string } | Fail> {
  if (mode() !== "live") return fail("Not available here.")
  const account = await currentAccount()
  if (!account || !isAdminEmail(account.email)) return fail("Admins only.")
  const lead = await candidateLeadFor(account)
  if (!lead) return fail("Create your candidate profile first.")
  if (!lead.submitted_at) return fail("Submit your profile first.")
  const at = new Date().toISOString()
  const domain = account.email.split("@")[1] ?? ""
  const db = getSupabase()!
  const { error } = await db
    .from("candidate_leads")
    .update({ verified_at: at, verified_email: account.email, verification_kind: "work", updated_at: at })
    .eq("id", lead.id)
  if (error) return fail("We couldn’t save that. Please try again.")
  await db.from("candidate_leads").update({ status: "verified" }).eq("id", lead.id).in("status", ["signed_up", "onboarding", "submitted"])
  return { ok: true, kind: "work", domain }
}

/* ---------------- Recruiter sign-up ---------------- */

export async function requestRecruiterCode(email: string, human?: string): Promise<{ ok: true; live: boolean } | Fail> {
  if (mode() !== "live") return { ok: true, live: false }
  const parsed = emailSchema.safeParse(email)
  if (!parsed.success) return fail("Enter a valid email address.")
  if (isDisposableEmail(parsed.data) || isPersonalDomain(parsed.data.split("@")[1]?.toLowerCase() ?? "")) {
    return fail("That’s a personal address. Use your company email, so we can verify the company.")
  }
  if (!(await checkHuman(human))) return fail(HUMAN_CHECK_FAILED)
  const sent = await issueCode(parsed.data, "signin", { recruiter: true })
  return sent.ok ? { ok: true, live: true } : sent
}

export async function confirmRecruiterCode(email: string, code: string): Promise<{ ok: true; existing?: boolean } | Fail> {
  if (mode() !== "live") return fail("Sign-up isn’t available right now.")
  const e = emailSchema.safeParse(email)
  const c = codeSchema.safeParse(code)
  if (!e.success || !c.success) return fail("Enter the 6-digit code from the email.")
  const checked = await confirmCode(e.data, "signin", c.data)
  if (!checked.ok) return checked
  const account = await accountFor(e.data)
  if (!account) return fail("Something went wrong. Please try again.")
  const admin = isAdminEmail(account.email)
  if (!admin && (await candidateLeadFor(account))) return fail(ROLE_CLASH_CANDIDATE)
  await startSession(account)
  // Already has access (or a request in review): straight in, no second request
  const lead = await recruiterLeadFor(account)
  if (lead && lead.status !== "rejected") return { ok: true, existing: true }
  return { ok: true }
}
