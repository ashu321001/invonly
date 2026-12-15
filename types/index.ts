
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
