import type { CompanyStage, JobFunction, NoticeDays, Profile, SearchStatus } from "./profile"

/** Where a candidate is in membership. */
export type MemberStatus = "draft" | "in_review" | "accepted" | "waitlist" | "not_now"

export type Verification = {
  kind: "work" | "college"
  /** Email domain only, e.g. "razorpay.com". The address itself is never shown. */
  domain: string
  verifiedAt: string
}

export type Badge =
  | "work-verified"
  | "college-verified"
  | "proof-of-work"
  | "immediate-joiner"
  | "serving-notice"
  | "offer-in-hand"
  | "open-to-relocate"

/** A member of the pool, as stored. Recruiter-side search reads from this. */
export type CandidateRecord = {
  id: string
  name: string
  /** Private. Shared only with a verified recruiter who unlocks this candidate. */
  contact: { email: string; phone: string }
  memberNo?: number
  status: MemberStatus
  profile: Profile
  verification?: Verification
  /** False hides the candidate from all search (e.g. "Not looking"). */
  searchable: boolean
  /** Last time preferences, pay expectations or cities were confirmed. */
  preferencesUpdatedAt: string
  joinedAt: string
}

/**
 * What recruiters see in search, before unlocking: the working profile,
 * including name, employer and college. Contact details (email, phone) and
 * the CV file are never part of it; they open only when a verified recruiter
 * unlocks the candidate. Companies the candidate blocked never see it.
 * Derived from a CandidateRecord, never stored separately.
 */
export type RecruiterCard = {
  candidateId: string
  name: string
  /** Current title, e.g. "Senior Software Engineer" */
  headline: string
  function?: JobFunction
  experienceYears?: number
  /** Current employer's name */
  employer?: string
  /** e.g. "Fintech · Late stage", shown next to the employer */
  employerNote?: string
  college?: string
  skills: string[]
  /** Expected fixed pay band in lakhs, rounded to ₹5 L steps */
  payBand: { min: number; max: number } | null
  payBandVisible: boolean
  notice: { days?: NoticeDays; serving: boolean; lastDay?: string }
  cities: string[]
  stages: CompanyStage[]
  status?: SearchStatus
  badges: Badge[]
  preferencesUpdatedAt?: string
}
