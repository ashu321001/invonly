/** The candidate profile built during onboarding. Pay values are in lakhs. */

export type MonthYear = { month: number; year: number }

export type JobFunction = "product" | "engineering" | "data-ml" | "eng-management"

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

export type Preferences = {
  status?: SearchStatus
  roles: string[]
  cities: string[]
  stages: string[]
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
  blocked: string[]
  hidePay: boolean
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
