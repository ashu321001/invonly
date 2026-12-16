/**
 * Member-area calculations: activity windows, search reach and the CV report.
 * Pure functions; `now` is passed in.
 */
import { companyById, recruiterById, sampleSearches } from "@/data/recruiters"
import { matchCandidate, type MismatchReason } from "@/lib/matching"
import type { CandidateRecord } from "@/types/candidate"
import type { Profile } from "@/types/profile"
import type { Company, ProfileView, Recruiter, RecruiterSearch, Unlock } from "@/types/recruiter"

export const WINDOW_DAYS = 30
const DAY = 86_400_000

export const withinDays = (iso: string, now: Date, days = WINDOW_DAYS) => now.getTime() - new Date(iso).getTime() <= days * DAY

export function activityStats(unlocks: Unlock[], views: ProfileView[], now: Date) {
  const recentViews = views.filter((v) => withinDays(v.at, now))
  return {
    views: recentViews.length,
    viewCompanies: new Set(recentViews.map((v) => v.companyId)).size,
    unlocks: unlocks.filter((u) => withinDays(u.at, now)).length,
  }
}

export type UnlockRow = Unlock & { company: Company; recruiter?: Recruiter; search?: RecruiterSearch }

export function unlockRows(
  unlocks: Unlock[],
  /** Companies and recruiters beyond the sample data (e.g. the recruiter side of this preview) */
  extra: { companies?: Company[]; recruiters?: Recruiter[] } = {}
): UnlockRow[] {
  return unlocks
    .map((u) => ({
      ...u,
      company: (companyById(u.companyId) ?? extra.companies?.find((c) => c.id === u.companyId)) as Company,
      recruiter: recruiterById(u.recruiterId) ?? extra.recruiters?.find((r) => r.id === u.recruiterId),
      search: sampleSearches.find((s) => s.id === u.searchId),
    }))
    .filter((u) => u.company)
    .sort((a, b) => b.at.localeCompare(a.at))
}

/* Search reach ---------------------------------------------------------- */

export type SearchResult = {
  search: RecruiterSearch
  company: Company
  match: boolean
  reasons: MismatchReason[]
}

/** Every sample search, and whether this member would appear in it. */
export function searchReach(
  candidate: Pick<CandidateRecord, "profile" | "searchable" | "preferencesUpdatedAt">,
  now: Date
): SearchResult[] {
  return sampleSearches
    .map((search) => {
      const company = companyById(search.companyId)!
      return { search, company, ...matchCandidate(candidate, search, company, now) }
    })
    .sort((a, b) => Number(b.match) - Number(a.match))
}

/* CV report --------------------------------------------------------------- */

export type CvPart = { label: string; score: number; max: number; note: string }
export type CvFix = { title: string; detail: string; impact: "High" | "Medium" }

/**
 * Phase 1: the CV reader is simulated, so impact findings are fixed sample
 * findings; the rest comes from the profile.
 */
export function cvReport(p: Profile) {
  const hasCv = !!p.cv
  const fn = p.employment.function
  const relevant = sampleSearches.filter((s) => !fn || s.functions.includes(fn))
  const demand = Array.from(new Set(relevant.flatMap((s) => s.skills)))
  const mine = new Set(p.education.skills.map((s) => s.toLowerCase()))
  const keywords = demand.map((k) => ({ keyword: k, have: mine.has(k.toLowerCase()) }))
  const matched = keywords.filter((k) => k.have).length
  const hasProof = p.education.proof.some((x) => x.url.trim())

  const parts: CvPart[] = [
    {
      label: "Clarity",
      score: hasCv ? 22 : 0,
      max: 25,
      note: hasCv ? "Clear titles and dates. One page per four years is about right." : "No CV uploaded yet.",
    },
    {
      label: "Impact",
      score: hasCv ? 13 : 0,
      max: 25,
      note: hasCv ? "2 of 9 bullet points show a measurable result." : "Upload a CV to see this.",
    },
    {
      label: "Search keywords",
      score: demand.length ? Math.round((matched / demand.length) * 25) : 0,
      max: 25,
      note: `${matched} of ${demand.length} skills recruiters search for in your field.`,
    },
    {
      label: "Proof of work",
      score: hasProof ? 20 : 5,
      max: 25,
      note: hasProof ? "A link recruiters can check. The strongest signal on InvOnly." : "No proof-of-work links yet.",
    },
  ]
  const score = parts.reduce((n, x) => n + x.score, 0)

  const strengths = [
    hasCv && p.employment.title && `Your title, ${p.employment.title}, matches the level of the searches you appear in.`,
    p.education.skills.length >= 8 && `${p.education.skills.length} specific skills, not buzzwords.`,
    hasProof && "Proof of work that a recruiter can open in one click.",
    p.employment.totalYears && p.employment.totalYears >= 4 && "Steady tenure: no role shorter than a year.",
  ].filter(Boolean) as string[]

  const missing = keywords.filter((k) => !k.have).map((k) => k.keyword)
  const fixes: CvFix[] = [
    !hasCv && { title: "Upload your CV", detail: "Recruiters read it the moment they unlock you.", impact: "High" as const },
    hasCv && {
      title: "Show impact in numbers",
      detail: "“Cut checkout latency by 38%” beats “Worked on checkout performance”. Aim for one number per role.",
      impact: "High" as const,
    },
    missing.length > 0 && {
      title: `Add ${missing.slice(0, 2).join(" and ")} if you have them`,
      detail: "Recruiters in your field search for these. Only add skills you’d be happy to be interviewed on.",
      impact: "Medium" as const,
    },
    !hasProof && { title: "Add a proof-of-work link", detail: "A repo, a launch or a write-up. It’s the strongest signal recruiters see.", impact: "High" as const },
    hasCv && {
      title: "Lead with your current scope",
      detail: "Open your latest role with what you own: the system, the team size, the users.",
      impact: "Medium" as const,
    },
  ].filter(Boolean) as CvFix[]

  return { score, parts, strengths, fixes, keywords, fileName: p.cv?.name }
}
