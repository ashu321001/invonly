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

/** A member of the pool, as stored. Recruiter-side search reads from this. */
export type CandidateRecord = {
  id: string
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
 * What recruiters see before unlocking: no name, employer, college or CV.
 * Derived from a CandidateRecord, never stored separately.
 */
export type AnonymousCard = {
  candidateId: string
  headline: string
  function?: JobFunction
  experienceYears?: number
  /** e.g. "Fintech · Series C", describing the current employer without naming it */
  currentCompany?: string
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
