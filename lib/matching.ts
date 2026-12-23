/**
 * Two-way preference matching and the recruiter card.
 *
 * Pure functions with no dates read from the clock: pass `now` in. The
 * candidate screens use these today ("How recruiters see you", "searches
 * you'd appear in"); recruiter search reuses them later.
 */
import { describeEmployer } from "@/data/companies"
import type { Badge, CandidateRecord, RecruiterCard, Verification } from "@/types/candidate"
import type { Profile } from "@/types/profile"
import type { Company, RecruiterSearch } from "@/types/recruiter"
import { REMOTE_ANYWHERE, isRemote } from "@/data/locations"

/* Freshness ----------------------------------------------------------- */

/** Nudge members to confirm their preferences after this many days. */
export const PREFERENCES_DUE_DAYS = 30
/** Leave search results entirely after this many days without a confirmation. */
export const PREFERENCES_HIDDEN_DAYS = 90

const DAY = 86_400_000

export function daysSince(iso: string, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / DAY))
}

export type Freshness = { days: number; state: "fresh" | "due" | "stale" }

export function preferenceFreshness(updatedAt: string | null | undefined, now: Date): Freshness {
  if (!updatedAt) return { days: 0, state: "fresh" }
  const days = daysSince(updatedAt, now)
  return {
    days,
    state: days >= PREFERENCES_HIDDEN_DAYS ? "stale" : days >= PREFERENCES_DUE_DAYS ? "due" : "fresh",
  }
}

/* Pay band ------------------------------------------------------------ */

/** Round expectations out to ₹5 L steps, so the band never reveals an exact figure. */
export function payBandFrom(e: Profile["expectations"]): { min: number; max: number } | null {
  const hi = e.expected ?? e.minimum
  const lo = e.minimum ?? e.expected
  if (!hi || !lo) return null
  const min = Math.floor(Math.min(lo, hi) / 5) * 5
  const max = Math.ceil(Math.max(lo, hi) / 5) * 5
  return { min, max: max === min ? min + 5 : max }
}

/* Recruiter card ------------------------------------------------------ */

export const badgeLabels: Record<Badge, string> = {
  "work-verified": "Work email verified",
  "college-verified": "College verified",
  "proof-of-work": "Proof of work",
  "immediate-joiner": "Immediate joiner",
  "serving-notice": "Serving notice",
  "offer-in-hand": "Offer in hand",
  "open-to-relocate": "Open to relocating",
}

export function badgesFor(profile: Profile, verification?: Verification): Badge[] {
  const out: Badge[] = []
  if (verification?.kind === "work") out.push("work-verified")
  if (verification?.kind === "college") out.push("college-verified")
  if (profile.education.proof.some((p) => p.url.trim())) out.push("proof-of-work")
  if (profile.pay.servingNotice) out.push("serving-notice")
  else if (profile.pay.noticeDays === 0) out.push("immediate-joiner")
  if (profile.expectations.offerInHand === "yes") out.push("offer-in-hand")
  if (profile.preferences.openToRelocate) out.push("open-to-relocate")
  return out
}

/** The card recruiters see in search. Never includes email, phone or the CV. */
export function toRecruiterCard(input: {
  id: string
  name: string
  profile: Profile
  verification?: Verification
  preferencesUpdatedAt?: string
}): RecruiterCard {
  const { profile: p } = input
  return {
    candidateId: input.id,
    name: input.name.trim() || "Your name",
    headline: p.employment.title.trim() || "Your title",
    function: p.employment.function,
    experienceYears: p.employment.totalYears,
    employer: p.employment.company.trim() || undefined,
    employerNote: describeEmployer(p.employment.company),
    college: p.education.college.trim() || undefined,
    skills: p.education.skills.slice(0, 6),
    payBand: payBandFrom(p.expectations),
    payBandVisible: p.privacy.showPayBand,
    notice: { days: p.pay.noticeDays, serving: p.pay.servingNotice, lastDay: p.pay.lastDay },
    cities: p.preferences.cities,
    stages: p.preferences.stages,
    status: p.preferences.status,
    badges: badgesFor(p, input.verification),
    preferencesUpdatedAt: input.preferencesUpdatedAt,
  }
}

/* Two-way matching ---------------------------------------------------- */

export type MismatchReason =
  | "not-searchable"
  | "stale"
  | "blocked"
  | "function"
  | "role"
  | "experience"
  | "city"
  | "budget"
  | "notice"
  | "company-stage"

export const mismatchLabels: Record<MismatchReason, string> = {
  "not-searchable": "You’re hidden from search",
  stale: "Your preferences need confirming",
  blocked: "You’ve blocked this company",
  function: "Different kind of role",
  role: "Not one of the roles you picked",
  experience: "Outside your experience",
  city: "Not in your locations",
  budget: "Budget is below your minimum",
  notice: "Needs a shorter notice period",
  "company-stage": "Not a kind of company you picked",
}

const lower = (xs: string[]) => xs.map((x) => x.toLowerCase())
const overlaps = (a: string[], b: string[]) => {
  const set = new Set(lower(a))
  return lower(b).some((x) => set.has(x))
}

/**
 * Location fit, anywhere in India or abroad: a shared place, or remote on both
 * sides when either side is open to remote from anywhere.
 */
export function locationsFit(mine: string[], theirs: string[]) {
  if (overlaps(mine, theirs)) return true
  const anywhere = (xs: string[]) => xs.some((x) => x.toLowerCase() === REMOTE_ANYWHERE.toLowerCase())
  return (anywhere(mine) && theirs.some(isRemote)) || (anywhere(theirs) && mine.some(isRemote))
}

/** Effective notice in days: serving notice counts down to the last day. */
export function effectiveNoticeDays(pay: Profile["pay"], now: Date): number | undefined {
  if (pay.servingNotice && pay.lastDay) {
    return Math.max(0, Math.ceil((new Date(pay.lastDay).getTime() - now.getTime()) / DAY))
  }
  return pay.noticeDays
}

/**
 * Does this candidate appear in this recruiter's search? Both sides must fit:
 * the candidate fits the search, and the company fits the candidate's wishes.
 */
export function matchCandidate(
  candidate: Pick<CandidateRecord, "profile" | "searchable" | "preferencesUpdatedAt">,
  search: RecruiterSearch,
  company: Company,
  now: Date,
  /** Names of companies in the same group as `company` */
  groupNames: string[] = []
): { match: boolean; reasons: MismatchReason[] } {
  const p = candidate.profile
  const reasons: MismatchReason[] = []

  // Candidate-side gates
  if (!candidate.searchable) reasons.push("not-searchable")
  if (preferenceFreshness(candidate.preferencesUpdatedAt, now).state === "stale") reasons.push("stale")
  if (overlaps(p.privacy.blocked, [company.name, ...groupNames])) reasons.push("blocked")
  if (p.preferences.stages.length && !p.preferences.stages.includes(company.stage)) reasons.push("company-stage")
  if (p.expectations.minimum !== undefined && search.budget.max < p.expectations.minimum) reasons.push("budget")
  // A search with no locations means "anywhere"
  if (search.cities.length && p.preferences.cities.length && !locationsFit(p.preferences.cities, search.cities)) reasons.push("city")

  // Search-side fit
  if (p.employment.function && search.functions.length && !search.functions.includes(p.employment.function)) {
    reasons.push("function")
  } else if (
    search.roleTitles.length &&
    p.preferences.roles.length &&
    !overlaps(p.preferences.roles, search.roleTitles)
  ) {
    reasons.push("role")
  }
  const years = p.employment.totalYears
  if (years !== undefined && (years < search.experience.min || years > search.experience.max)) reasons.push("experience")
  const notice = effectiveNoticeDays(p.pay, now)
  if (notice !== undefined && notice > search.maxNoticeDays) reasons.push("notice")

  return { match: reasons.length === 0, reasons }
}
