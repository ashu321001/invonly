import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { getSupabase } from "@/lib/supabase/server"
import { confidentialName } from "@/lib/jobs"
import type { CandidateRecord } from "@/types/candidate"
import type { Job } from "@/types/job"
import type { CompanyStage, JobFunction, Profile } from "@/types/profile"

export const JOB_COLS =
  "id, slug, recruiter_lead_id, company_name, company_domain, company, confidential, title, function, experience_min, experience_max, locations, work_mode, pay_min, pay_max, job_type, description, skills, status, views, created_at, updated_at, expires_at"

export type JobRow = {
  id: string
  slug: string
  recruiter_lead_id: string | null
  company_name: string
  company_domain: string | null
  company: { sector?: string; stage?: CompanyStage; stageLabel?: string; size?: string } | null
  confidential: boolean
  title: string
  function: string
  experience_min: number
  experience_max: number
  locations: string[] | null
  work_mode: Job["workMode"]
  pay_min: number | string
  pay_max: number | string
  job_type: Job["jobType"]
  description: string
  skills: string[] | null
  status: Job["status"]
  views: number
  created_at: string
  updated_at: string
  expires_at: string
}

/** A database row as the public sees it: confidential jobs never carry the name or domain */
export function rowToJob(r: JobRow, opts: { reveal?: boolean } = {}): Job {
  const company = r.company ?? {}
  const hide = r.confidential && !opts.reveal
  return {
    id: r.id,
    slug: r.slug,
    companyName: hide ? confidentialName(company) : r.company_name,
    companyDomain: hide ? null : r.company_domain,
    confidential: r.confidential,
    company: { sector: company.sector, stage: company.stage, stageLabel: company.stageLabel, size: company.size },
    title: r.title,
    function: r.function as JobFunction,
    experience: { min: r.experience_min, max: r.experience_max },
    locations: r.locations ?? [],
    workMode: r.work_mode,
    pay: { min: Number(r.pay_min), max: Number(r.pay_max) },
    jobType: r.job_type,
    description: r.description,
    skills: r.skills ?? [],
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    expiresAt: r.expires_at,
  }
}

/** Live jobs for the public list. Refreshed when a job changes, and every few minutes. */
export async function listLiveJobs(): Promise<Job[]> {
  "use cache"
  cacheTag("jobs")
  cacheLife("minutes")
  const db = getSupabase()
  if (!db) return []
  const { data, error } = await db
    .from("jobs")
    .select(JOB_COLS)
    .eq("status", "live")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(300)
  if (error) {
    console.error(`[jobs] list: ${error.message}`)
    return []
  }
  return (data as JobRow[]).map((r) => rowToJob(r))
}

/** One job by its address, open or not (closed jobs still show, marked closed) */
export async function jobBySlug(slug: string): Promise<Job | null> {
  "use cache"
  cacheTag("jobs")
  cacheLife("minutes")
  const db = getSupabase()
  if (!db || !/^[a-z0-9-]{3,120}$/.test(slug)) return null
  const { data, error } = await db.from("jobs").select(JOB_COLS).eq("slug", slug).maybeSingle()
  if (error || !data) return null
  return rowToJob(data as JobRow)
}

/* ---------------- Candidates as recruiters see them ---------------- */

const emptyProfile: Profile = {
  cv: null,
  employment: { company: "", title: "" },
  pay: { servingNotice: false },
  preferences: { roles: [], cities: [], stages: [] },
  expectations: { reasons: [], note: "" },
  education: { college: "", skills: [], proof: [] },
  privacy: { blocked: [], showPayBand: false, consentReview: false, consentShare: false },
}

type SavedProfile = Partial<Profile> & { searchable?: boolean; preferencesUpdatedAt?: string | null }

/** A saved profile with every section present */
export function normalizeProfile(raw: unknown): { profile: Profile; searchable: boolean; preferencesUpdatedAt: string | null } {
  const p = (raw && typeof raw === "object" ? raw : {}) as SavedProfile
  const profile = Object.fromEntries(
    (Object.keys(emptyProfile) as (keyof Profile)[]).map((k) => [
      k,
      k === "cv" ? (p.cv ?? null) : p[k] && typeof p[k] === "object" ? { ...(emptyProfile[k] as object), ...(p[k] as object) } : emptyProfile[k],
    ])
  ) as Profile
  return { profile, searchable: p.searchable !== false, preferencesUpdatedAt: p.preferencesUpdatedAt ?? null }
}

export type LeadForRecord = {
  id: string
  name: string
  email: string
  phone: string | null
  member_no: number | null
  decision: string | null
  decided_at: string | null
  created_at: string
  verified_at: string | null
  verified_email: string | null
  verification_kind: "work" | "college" | null
  candidate_profiles: { profile: unknown; updated_at: string } | { profile: unknown; updated_at: string }[] | null
}

export const LEAD_RECORD_COLS =
  "id, name, email, phone, member_no, decision, decided_at, created_at, verified_at, verified_email, verification_kind, candidate_profiles ( profile, updated_at )"

/**
 * A candidate as a recruiter may hold them: never current pay, CV file or
 * verified address. Contact details only when `withContact`.
 */
export function toRecord(l: LeadForRecord, withContact: boolean): CandidateRecord {
  const saved = Array.isArray(l.candidate_profiles) ? l.candidate_profiles[0] : l.candidate_profiles
  const { profile, searchable, preferencesUpdatedAt } = normalizeProfile(saved?.profile)
  const safe: Profile = {
    ...profile,
    cv: profile.cv ? { name: "CV", size: 0, uploadedAt: profile.cv.uploadedAt } : null,
    // Exact current pay is never shared; notice details are
    pay: {
      noticeDays: profile.pay.noticeDays,
      servingNotice: profile.pay.servingNotice,
      lastDay: profile.pay.lastDay,
      buyout: profile.pay.buyout,
    },
    expectations: {
      ...profile.expectations,
      offerAmount: undefined,
      note: "",
    },
    privacy: { ...profile.privacy, blocked: [] },
  }
  return {
    id: l.id,
    name: l.name,
    contact: withContact ? { email: l.email, phone: l.phone ?? "" } : { email: "", phone: "" },
    memberNo: l.member_no ?? undefined,
    status: "accepted",
    profile: safe,
    verification:
      l.verified_at && l.verified_email && l.verification_kind
        ? { kind: l.verification_kind, domain: l.verified_email.split("@")[1] ?? "", verifiedAt: l.verified_at }
        : undefined,
    searchable,
    preferencesUpdatedAt: preferencesUpdatedAt ?? saved?.updated_at ?? l.decided_at ?? l.created_at,
    joinedAt: l.decided_at ?? l.created_at,
  }
}

/** Blocked names from a saved profile (kept server-side; never sent to recruiters) */
export function blockedNames(l: Pick<LeadForRecord, "candidate_profiles">): string[] {
  const saved = Array.isArray(l.candidate_profiles) ? l.candidate_profiles[0] : l.candidate_profiles
  return normalizeProfile(saved?.profile).profile.privacy.blocked.map((b) => b.toLowerCase())
}
