import type { CompanyStage, JobFunction } from "./profile"

export type WorkMode = "onsite" | "hybrid" | "remote"
export type JobType = "full_time" | "contract" | "internship"
export type JobStatus = "live" | "closed"

export type ApplicationStatus =
  | "applied"
  | "viewed"
  | "shortlisted"
  | "interviewing"
  | "offer"
  | "hired"
  | "not_selected"
  | "withdrawn"

/** A job as anyone may see it. Confidential jobs carry a description, not the company's name. */
export type Job = {
  id: string
  slug: string
  /** The company's name, or e.g. "A growth-stage fintech" when confidential */
  companyName: string
  companyDomain: string | null
  confidential: boolean
  company: { sector?: string; stage?: CompanyStage; stageLabel?: string; size?: string }
  title: string
  function: JobFunction
  experience: { min: number; max: number }
  locations: string[]
  workMode: WorkMode
  /** Fixed pay range in lakhs a year */
  pay: { min: number; max: number }
  jobType: JobType
  description: string
  skills: string[]
  status: JobStatus
  createdAt: string
  updatedAt: string
  expiresAt: string
}

/** What a recruiter fills in to post or edit a job */
export type JobInput = {
  title: string
  function: JobFunction
  experienceMin: number
  experienceMax: number
  locations: string[]
  workMode: WorkMode
  payMin: number
  payMax: number
  jobType: JobType
  description: string
  skills: string[]
  confidential: boolean
  /** Only the InvOnly team may post for another company */
  companyName?: string
  companyDomain?: string
  companyStage?: CompanyStage
  companySector?: string
}

/** A job in the recruiter's own list */
export type MyJob = Job & {
  views: number
  applicants: number
  newApplicants: number
  /** Applications from people still in review: they reach you once accepted */
  held: number
}

/** A candidate's application, as they see it */
export type MyApplication = {
  id: string
  status: ApplicationStatus
  createdAt: string
  updatedAt: string
  job: Job
  /** False until InvOnly accepts the candidate; then the recruiter sees it */
  visible: boolean
}
