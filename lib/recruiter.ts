/**
 * Recruiter search over the candidate pool. Two-way: a candidate appears only
 * when they fit the recruiter's filters AND the recruiter's company fits what
 * the candidate asked for. Pure functions; `now` is passed in.
 */
import { stageWants } from "@/lib/format-labels"
import { matchCandidate, toRecruiterCard, type MismatchReason } from "@/lib/matching"
import type { CandidateRecord, RecruiterCard } from "@/types/candidate"
import type { Company, RecruiterFilters, RecruiterSearch } from "@/types/recruiter"

export const defaultFilters: RecruiterFilters = {
  query: "",
  functions: [],
  skills: [],
  locations: [],
  experience: { min: 0, max: 30 },
  budgetMax: undefined,
  maxNoticeDays: 90,
}

/** The candidate's own wishes: these hide a candidate, but we may say how many. */
const WISH_REASONS: MismatchReason[] = ["company-stage", "budget", "city", "role"]
/** Hidden entirely, never counted: paused, stale, or this company is blocked. */
const PRIVATE_REASONS: MismatchReason[] = ["not-searchable", "stale", "blocked"]

export function filtersToSearch(f: RecruiterFilters, company: Company, recruiterId: string): RecruiterSearch {
  return {
    id: "live",
    recruiterId,
    companyId: company.id,
    label: f.query || "Search",
    functions: f.functions,
    roleTitles: [],
    cities: f.locations,
    budget: { min: 0, max: f.budgetMax ?? 100_000 },
    maxNoticeDays: f.maxNoticeDays,
    experience: f.experience,
    skills: f.skills,
  }
}

const lc = (s: string) => s.toLowerCase()

/** Free-text match over title, roles, skills and employer. */
function textFits(c: CandidateRecord, query: string) {
  const q = lc(query.trim())
  if (!q) return true
  const p = c.profile
  const hay = [p.employment.title, p.employment.company, ...p.preferences.roles, ...p.education.skills].map(lc).join(" · ")
  return q.split(/\s+/).every((w) => hay.includes(w))
}

export type PoolResult = {
  record: CandidateRecord
  card: RecruiterCard
  skillHits: string[]
  why: string[]
}

export function searchPool(
  pool: CandidateRecord[],
  filters: RecruiterFilters,
  company: Company,
  now: Date,
  recruiterId: string
): { results: PoolResult[]; hiddenByWishes: number } {
  const search = filtersToSearch(filters, company, recruiterId)
  const results: PoolResult[] = []
  let hiddenByWishes = 0

  for (const c of pool) {
    if (!textFits(c, filters.query)) continue
    const skillHits = filters.skills.filter((s) => c.profile.education.skills.some((k) => lc(k) === lc(s)))
    if (filters.skills.length && skillHits.length === 0) continue

    const { match, reasons } = matchCandidate(c, search, company, now)
    if (reasons.some((r) => PRIVATE_REASONS.includes(r))) continue
    if (!match) {
      if (reasons.every((r) => WISH_REASONS.includes(r))) hiddenByWishes++
      continue
    }
    results.push({
      record: c,
      card: toRecruiterCard({ id: c.id, name: c.name, profile: c.profile, verification: c.verification, preferencesUpdatedAt: c.preferencesUpdatedAt }),
      skillHits,
      why: whyTheyFit(c, filters, company),
    })
  }

  const statusRank = { active: 0, open: 1, exploring: 2 } as const
  results.sort(
    (a, b) =>
      b.skillHits.length - a.skillHits.length ||
      (statusRank[a.record.profile.preferences.status ?? "exploring"] - statusRank[b.record.profile.preferences.status ?? "exploring"]) ||
      b.record.preferencesUpdatedAt.localeCompare(a.record.preferencesUpdatedAt)
  )
  return { results, hiddenByWishes }
}

/** Plain-language reasons the match works both ways. */
export function whyTheyFit(c: CandidateRecord, f: RecruiterFilters, company: Company): string[] {
  const p = c.profile
  const out: string[] = []
  if (p.preferences.status === "active") out.push("Actively looking")
  if (p.preferences.stages.includes(company.stage)) out.push(`Wants ${stageWants[company.stage]} companies`)
  if (f.budgetMax !== undefined && p.expectations.minimum !== undefined) out.push("Your budget meets their minimum")
  const shared = f.locations.filter((l) => p.preferences.cities.some((x) => lc(x) === lc(l)))
  if (shared.length) out.push(`Open to ${shared.join(", ")}`)
  else if (!f.locations.length) out.push(`Open to ${p.preferences.cities.slice(0, 2).join(", ")}`)
  return out
}

/** Find one candidate in the pool. */
export const findCandidate = (pool: CandidateRecord[], id: string) => pool.find((c) => c.id === id)
