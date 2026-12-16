
export type Invite = {
  code: string
  status: "valid" | "used"
  inviter: { name: string; role: string; memberSince: string }
}

/* Join flow ---------------------------------------------------------- */

export type ExperienceBand = "under-2" | "2-5" | "5-8" | "8-12" | "12-plus"
export type Discipline = "product" | "engineering" | "data-ml" | "eng-management" | "other"
/** Where someone is open to working. Never a reason to turn anyone away. */
export type LocationPreference = "india" | "abroad" | "both"

export type EligibilityAnswers = {
  experience?: ExperienceBand
  discipline?: Discipline
  location?: LocationPreference
}
