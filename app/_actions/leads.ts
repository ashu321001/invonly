"use server"

import { getSupabase } from "@/lib/supabase/server"
import {
  candidateLeadSchema,
  profileSyncSchema,
  recruiterLeadSchema,
  verifiedSchema,
  type CandidateLeadInput,
  type ProfileSyncInput,
  type RecruiterLeadInput,
  type VerifiedInput,
} from "@/lib/leads/schemas"

/**
 * Lead capture. Each function validates its input, writes with the server's
 * secret key, and reports only whether it worked: callers never see data
 * back. With no Supabase configured, every call is a quiet no-op.
 */
type Result = { ok: boolean }

const MAX_PROFILE_BYTES = 60_000
const now = () => new Date().toISOString()

function fail(where: string, error: { message?: string } | null | undefined): Result {
  // Message only: never log the person's details
  console.error(`[leads] ${where}: ${error?.message ?? "invalid input"}`)
  return { ok: false }
}

export async function recordCandidateLead(input: CandidateLeadInput): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = candidateLeadSchema.safeParse(input)
  if (!parsed.success) return fail("candidate", null)
  const v = parsed.data
  if (v.website) return { ok: true } // a bot: pretend it worked, save nothing

  const { error } = await db.from("candidate_leads").upsert({
    id: v.leadId,
    updated_at: now(),
    name: v.name,
    email: v.email.toLowerCase(),
    phone: v.phone || null,
    path: v.path,
    invite_code: v.inviteCode || null,
    experience: v.answers.experience ?? null,
    discipline: v.answers.discipline ?? null,
    location: v.answers.location ?? null,
    source: v.source,
  })
  return error ? fail("candidate", error) : { ok: true }
}

export async function syncCandidateProfile(input: ProfileSyncInput, submitted = false): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = profileSyncSchema.safeParse(input)
  if (!parsed.success) return fail("profile", null)
  const v = parsed.data
  if (JSON.stringify(v.profile).length > MAX_PROFILE_BYTES) return fail("profile", { message: "too large" })

  const at = now()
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
      ...(submitted ? { submitted_at: at } : {}),
    })
    .eq("id", v.leadId)
  if (lead.error) return fail("profile", lead.error)

  // Status only ever moves forward
  const status = submitted
    ? await db.from("candidate_leads").update({ status: "submitted" }).eq("id", v.leadId).in("status", ["signed_up", "onboarding"])
    : await db.from("candidate_leads").update({ status: "onboarding" }).eq("id", v.leadId).eq("status", "signed_up")
  return status.error ? fail("profile", status.error) : { ok: true }
}

export async function markCandidateVerified(input: VerifiedInput): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = verifiedSchema.safeParse(input)
  if (!parsed.success) return fail("verified", null)
  const v = parsed.data
  const { error } = await db
    .from("candidate_leads")
    .update({
      status: "verified",
      updated_at: now(),
      verified_at: now(),
      verified_email: v.email.toLowerCase(),
      verification_kind: v.kind,
    })
    .eq("id", v.leadId)
  return error ? fail("verified", error) : { ok: true }
}

export async function recordRecruiterLead(input: RecruiterLeadInput): Promise<Result> {
  const db = getSupabase()
  if (!db) return { ok: false }
  const parsed = recruiterLeadSchema.safeParse(input)
  if (!parsed.success) return fail("recruiter", null)
  const v = parsed.data
  const { error } = await db.from("recruiter_leads").upsert({
    id: v.leadId,
    updated_at: now(),
    name: v.name,
    work_email: v.workEmail.toLowerCase(),
    title: v.title || null,
    company_name: v.company.name,
    company_domain: v.company.domain.toLowerCase(),
    company: v.company,
    hires_for: v.hiresFor,
    source: v.source,
  })
  return error ? fail("recruiter", error) : { ok: true }
}
