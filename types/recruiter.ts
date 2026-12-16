/**
 * Recruiter-side model. Not used by any screen in Phase 1 except the
 * candidate's "Who unlocked you" and "views" data, but shaped so the
 * recruiter product (verified sign-up, credits, search, unlock) can plug in.
 */
import type { CompanyStage, JobFunction, NoticeDays } from "./profile"

export type Company = {
  id: string
  name: string
  domain: string
  sector: string
  stage: CompanyStage
  /** e.g. "Series C", shown alongside the stage */
  stageLabel: string
  size: string
  /** Other companies in the same group, blocked together */
  groupIds?: string[]
}

export type RecruiterVerification = {
  status: "pending" | "verified" | "rejected"
  method: "work-email" | "manual"
  verifiedAt?: string
}

export type Recruiter = {
  id: string
  name: string
  title: string
  companyId: string
  verification: RecruiterVerification
}

export type Plan = "starter" | "growth" | "enterprise"

export type Subscription = {
  companyId: string
  plan: Plan
  seats: number
  creditsPerMonth: number
  renewsOn: string
}

export type CreditTransaction = {
  id: string
  companyId: string
  recruiterId?: string
  kind: "grant" | "purchase" | "unlock" | "refund"
  /** Positive adds credits, negative spends them */
  amount: number
  at: string
  unlockId?: string
}

/** A recruiter's search. Matching is two-way: see lib/matching.ts. */
export type RecruiterSearch = {
  id: string
  recruiterId: string
  companyId: string
  /** Human label, e.g. "Senior Backend Engineer, Payments" */
  label: string
  functions: JobFunction[]
  roleTitles: string[]
  cities: string[]
  /** Fixed-pay budget in lakhs */
  budget: { min: number; max: number }
  maxNoticeDays: NoticeDays
  experience: { min: number; max: number }
  skills: string[]
}

export type Unlock = {
  id: string
  candidateId: string
  recruiterId: string
  companyId: string
  searchId?: string
  at: string
  credits: number
}

/** A candidate card shown in a recruiter's search results (counted, never named to the candidate). */
export type ProfileView = {
  id: string
  candidateId: string
  companyId: string
  searchId?: string
  at: string
}

export type Block = {
  candidateId: string
  companyId: string
  at: string
  source: "onboarding" | "unlock" | "settings"
}

export type SpamReport = {
  id: string
  candidateId: string
  companyId: string
  unlockId?: string
  reason: "spam" | "not-real-role" | "asked-for-money" | "other"
  note?: string
  at: string
  status: "open" | "reviewed"
}

/* Recruiter app (Phase 1 front end) ------------------------------------ */

/** What a recruiter types into search. Empty lists mean "any". */
export type RecruiterFilters = {
  /** Free text over titles, skills and employers */
  query: string
  functions: JobFunction[]
  skills: string[]
  locations: string[]
  experience: { min: number; max: number }
  /** Highest fixed pay the role can offer, in lakhs. Undefined = not set. */
  budgetMax?: number
  maxNoticeDays: NoticeDays
}

export type SavedSearch = {
  id: string
  label: string
  filters: RecruiterFilters
  savedAt: string
  /** Candidate ids seen when last opened, to count new matches */
  seenIds: string[]
}

export type PipelineStage = "contacted" | "interviewing" | "offer" | "hired" | "not-a-fit"

export type PipelineEntry = { stage: PipelineStage; note: string; updatedAt: string }

export type TeamMember = { id: string; name: string; email: string; role: "admin" | "recruiter"; status: "active" | "invited" }
