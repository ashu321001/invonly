import type { Decision } from "@/lib/review"
import type { Company } from "@/types/recruiter"
import type { EligibilityAnswers } from "@/types"
import type { JobFunction } from "@/types/profile"

export type Mode = "demo" | "leads" | "live"

/** Everything the browser needs to rebuild a signed-in person’s screens */
export type Me = {
  mode: Mode
  signedIn: boolean
  email: string | null
  isAdmin: boolean
  candidate: null | {
    leadId: string
    name: string
    email: string
    phone: string
    path: "invite" | "apply" | null
    inviteCode: string | null
    answers: EligibilityAnswers
    profile: Record<string, unknown> | null
    completedSteps: string[]
    submittedAt: string | null
    verification: null | { kind: "work" | "college"; domain: string; verifiedAt: string }
    decision: Decision | null
    decisionNote: string | null
    decidedAt: string | null
    memberNo: number | null
  }
  recruiter: null | {
    leadId: string
    name: string
    title: string
    email: string
    hiresFor: JobFunction[]
    company: Company
    status: "pending_verification" | "verified" | "rejected"
    decisionNote: string | null
    submittedAt: string
  }
}

export const signedOut = (mode: Mode): Me => ({
  mode,
  signedIn: false,
  email: null,
  isAdmin: false,
  candidate: null,
  recruiter: null,
})
