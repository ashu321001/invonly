/** The candidate profile built during onboarding. Pay values are in lakhs. */

export type MonthYear = { month: number; year: number }

/** Open to every field, like Instahyre; the review decides who joins */
export type JobFunction = "product" | "engineering" | "data-ml" | "eng-management" | "design" | "marketing" | "sales" | "operations" | "finance" | "hr" | "other"

export type CvFile = { name: string; size: number; uploadedAt: string } | null

export type Employment = {
  company: string
  title: string
  function?: JobFunction
  startedOn?: MonthYear
  totalYears?: number
}

export type NoticeDays = 0 | 15 | 30 | 60 | 90

export type CurrentPay = {
  fixed?: number
  variable?: number
  hasEsops?: "yes" | "no"
  esopValue?: number
  esopVesting?: string
  noticeDays?: NoticeDays
  servingNotice: boolean
  lastDay?: string
  buyout?: "yes" | "no" | "unsure"
}

export type SearchStatus = "active" | "open" | "exploring"

/** Kinds of company. Shared with recruiter companies for two-way matching. */
export type CompanyStage = "early" | "growth" | "late" | "listed" | "gcc"

export type Preferences = {
  status?: SearchStatus
  roles: string[]
  /** Cities, countries or remote, in India or abroad */
  cities: string[]
  stages: CompanyStage[]
  /** Shown on the card as a badge; doesn’t change who matches */
  openToRelocate?: boolean
}

export type Expectations = {
  expected?: number
  minimum?: number
  reasons: string[]
  note: string
  offerInHand?: "yes" | "no"
  offerAmount?: number
  offerDeadline?: string
}

export type ProofLink = { kind: string; url: string }

export type Education = {
  degree?: string
  college: string
  gradYear?: number
  skills: string[]
  proof: ProofLink[]
}

export type Privacy = {
  /** Company names. Blocked companies never see the candidate in search. */
  blocked: string[]
  /**
   * Show the expected pay band on the recruiter card before unlock.
   * Recruiters can always filter by budget; exact current pay is never shown.
   */
  showPayBand: boolean
  consentReview: boolean
  consentShare: boolean
}

export type Profile = {
  cv: CvFile
  employment: Employment
  pay: CurrentPay
  preferences: Preferences
  expectations: Expectations
  education: Education
  privacy: Privacy
}

export type SectionKey = Exclude<keyof Profile, "cv">
