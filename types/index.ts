/** Pay in lakhs per year (1 L = ₹1,00,000). */
export type Pay = {
  min: number
  max: number
  basis: "fixed" | "total"
  extras: string[]
}

export type City = "Bengaluru" | "Gurgaon"
export type WorkMode = "On-site" | "Hybrid" | "Remote"

/** An open role, described without naming the company. */
export type Role = {
  id: string
  title: string
  team: string
  company: {
    /** Anonymised description, e.g. "Series C fintech" */
    descriptor: string
    sector: string
    stage: string
    size: string
  }
  city: City
  workMode: WorkMode
  experience: { min: number; max: number }
  pay: Pay
  /** One line on what makes it worth a look */
  hook: string
}

export type Invite = {
  code: string
  status: "valid" | "used"
  inviter: { name: string; role: string; memberSince: string }
}

/* Join flow ---------------------------------------------------------- */

export type ExperienceBand = "under-2" | "2-4" | "4-6" | "6-8" | "8-plus"
export type Discipline = "product" | "engineering" | "data-ml" | "eng-management" | "other"
export type CityPreference = "bengaluru" | "gurgaon" | "either" | "elsewhere"

export type EligibilityAnswers = {
  experience?: ExperienceBand
  discipline?: Discipline
  city?: CityPreference
}
