/**
 * Jobs: labels, matching a job to a candidate, and how a job is described to
 * search engines. Pure functions; `now` is passed in.
 */
import { REMOTE_ANYWHERE, REMOTE_INDIA, isRemote } from "@/data/locations"
import { formatPayRange } from "@/lib/format"
import { functionLabels, stageWants } from "@/lib/format-labels"
import { locationsFit } from "@/lib/matching"
import type { ApplicationStatus, Job, JobType, WorkMode } from "@/types/job"
import type { CompanyStage, Profile } from "@/types/profile"

export const JOB_DAYS = 30

export const workModeLabels: Record<WorkMode, string> = { onsite: "On-site", hybrid: "Hybrid", remote: "Remote" }
export const jobTypeLabels: Record<JobType, string> = { full_time: "Full-time", contract: "Contract", internship: "Internship" }

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  applied: "Applied",
  viewed: "Viewed",
  shortlisted: "Shortlisted",
  interviewing: "Interviewing",
  offer: "Offer",
  hired: "Hired",
  not_selected: "Not selected",
  withdrawn: "Withdrawn",
}

/** Stages a recruiter can move an applicant to, in order */
export const recruiterStages: ApplicationStatus[] = ["viewed", "shortlisted", "interviewing", "offer", "hired", "not_selected"]

/** Candidate-facing progress, in order (not selected and withdrawn end it) */
export const progressSteps: ApplicationStatus[] = ["applied", "viewed", "shortlisted", "interviewing", "offer"]

const SECTORS_LOWER = (s?: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : "")

/** "A growth-stage fintech", from what we know about a company */
export function confidentialName(company: { sector?: string; stage?: CompanyStage }): string {
  const stage = company.stage ? stageWants[company.stage] : ""
  const sector = SECTORS_LOWER(company.sector) || "company"
  const phrase = [stage, sector].filter(Boolean).join(" ")
  return `${/^[aeiou]/i.test(phrase) ? "An" : "A"} ${phrase}`
}

export function isExpired(job: Pick<Job, "expiresAt">, now: Date) {
  return new Date(job.expiresAt).getTime() <= now.getTime()
}

export const isOpen = (job: Pick<Job, "status" | "expiresAt">, now: Date) => job.status === "live" && !isExpired(job, now)

export function daysLeft(job: Pick<Job, "expiresAt">, now: Date) {
  return Math.max(0, Math.ceil((new Date(job.expiresAt).getTime() - now.getTime()) / 86_400_000))
}

/** "Bengaluru, Pune · Hybrid" or "Remote (India)" */
export function jobPlace(job: Pick<Job, "locations" | "workMode">): string {
  if (job.workMode === "remote") return job.locations.length ? `Remote · ${job.locations.filter((l) => !isRemote(l)).join(", ") || "India"}` : "Remote"
  const places = job.locations.filter((l) => !isRemote(l))
  return [places.join(", ") || "India", workModeLabels[job.workMode]].join(" · ")
}

export const jobPay = (job: Pick<Job, "pay">) => formatPayRange(job.pay.min, job.pay.max)

export const jobExperience = (job: Pick<Job, "experience">) =>
  job.experience.max >= 30 ? `${job.experience.min}+ yrs` : `${job.experience.min}–${job.experience.max} yrs`

/** "senior-backend-engineer-acme-3f9a" */
export function slugFor(title: string, company: string, id: string): string {
  const words = `${title} ${company}`
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "")
  return `${words || "job"}-${id.replace(/-/g, "").slice(0, 6)}`
}

export type JobMatch = {
  /** No hard mismatch: the role, pay and place all work for the candidate */
  fit: boolean
  score: number
  /** Why it suits them, most important first */
  reasons: string[]
  /** What doesn't line up */
  gaps: string[]
  blocked: boolean
}

/**
 * How well a job suits a candidate. Hard gaps: a blocked company, a
 * different field, pay below their minimum, or a place they didn't pick.
 */
export function matchJob(job: Job, p: Profile, extra: { blockedNames?: string[] } = {}): JobMatch {
  const reasons: string[] = []
  const gaps: string[] = []
  let hard = false
  let score = 0

  const blockedList = [...p.privacy.blocked, ...(extra.blockedNames ?? [])].map((b) => b.toLowerCase())
  const blocked = !job.confidential && blockedList.includes(job.companyName.toLowerCase())

  const fn = p.employment.function
  if (fn && fn === job.function) {
    score += 3
    reasons.push(`${functionLabels[fn]} role, like yours`)
  } else if (fn) {
    hard = true
    gaps.push(`A ${functionLabels[job.function].toLowerCase()} role`)
  }

  const roles = p.preferences.roles.map((r) => r.toLowerCase())
  if (roles.some((r) => job.title.toLowerCase().includes(r) || r.includes(job.title.toLowerCase()))) {
    score += 2
    reasons.push("One of the roles you want")
  }

  const min = p.expectations.minimum ?? p.expectations.expected
  if (min !== undefined) {
    if (job.pay.max >= min) {
      score += 2
      reasons.push(`${formatPayRange(job.pay.min, job.pay.max)} meets your minimum`)
    } else {
      hard = true
      gaps.push("Pays below your minimum")
    }
  }

  const mine = p.preferences.cities
  const theirs = job.workMode === "remote" ? [...job.locations, REMOTE_INDIA, ...(job.locations.some((l) => l === REMOTE_ANYWHERE) ? [REMOTE_ANYWHERE] : [])] : job.locations
  if (!mine.length || locationsFit(mine, theirs) || (job.workMode === "remote" && mine.some(isRemote))) {
    score += 1
    if (mine.length) reasons.push(job.workMode === "remote" ? "Remote, as you wanted" : "In a location you picked")
  } else if (p.preferences.openToRelocate) {
    reasons.push("Needs a move; you’re open to relocating")
  } else {
    hard = true
    gaps.push("Not in your locations")
  }

  const years = p.employment.totalYears
  if (years !== undefined) {
    if (years >= job.experience.min - 1 && years <= job.experience.max + 2) score += 1
    else gaps.push(`Asks for ${jobExperience(job)}`)
  }

  if (p.preferences.stages.length && job.company.stage && !p.preferences.stages.includes(job.company.stage)) {
    gaps.push("Not a kind of company you picked")
  }

  const mySkills = new Set(p.education.skills.map((s) => s.toLowerCase()))
  const shared = job.skills.filter((s) => mySkills.has(s.toLowerCase()))
  if (shared.length) {
    score += Math.min(shared.length, 3)
    reasons.push(`${shared.length} of your skills: ${shared.slice(0, 3).join(", ")}`)
  }

  return { fit: !hard && !blocked, score, reasons, gaps, blocked }
}

/** Search-engine description of a job (schema.org JobPosting, for Google for Jobs) */
export function jobPostingJsonLd(job: Job, url: string, siteName: string) {
  const places = job.locations.filter((l) => !isRemote(l))
  const html = job.description
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!).replace(/\n/g, "<br>")}</p>`)
    .join("")
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: html,
    datePosted: job.createdAt,
    validThrough: job.expiresAt,
    employmentType: job.jobType === "full_time" ? "FULL_TIME" : job.jobType === "contract" ? "CONTRACTOR" : "INTERN",
    hiringOrganization: job.confidential
      ? { "@type": "Organization", name: job.companyName }
      : { "@type": "Organization", name: job.companyName, ...(job.companyDomain ? { sameAs: `https://${job.companyDomain}` } : {}) },
    ...(places.length
      ? { jobLocation: places.map((p) => ({ "@type": "Place", address: { "@type": "PostalAddress", addressLocality: p, addressCountry: "IN" } })) }
      : {}),
    ...(job.workMode === "remote"
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }
      : {}),
    baseSalary: {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: { "@type": "QuantitativeValue", minValue: Math.round(job.pay.min * 100_000), maxValue: Math.round(job.pay.max * 100_000), unitText: "YEAR" },
    },
    experienceRequirements: { "@type": "OccupationalExperienceRequirements", monthsOfExperience: job.experience.min * 12 },
    skills: job.skills.join(", "),
    directApply: true,
    url,
    identifier: { "@type": "PropertyValue", name: siteName, value: job.id },
  }
}

/** Why an applicant suits a job, from the recruiter's side */
export function applicantFit(job: Job, p: Profile): { points: string[]; gaps: string[] } {
  const points: string[] = []
  const gaps: string[] = []
  if (p.employment.function === job.function) points.push(`${functionLabels[job.function]} background`)
  else if (p.employment.function) gaps.push(`${functionLabels[p.employment.function]} background`)
  const years = p.employment.totalYears
  if (years !== undefined) {
    if (years >= job.experience.min && years <= job.experience.max) points.push(`${years} yrs, within ${jobExperience(job)}`)
    else gaps.push(`${years} yrs, outside ${jobExperience(job)}`)
  }
  const mySkills = new Set(p.education.skills.map((s) => s.toLowerCase()))
  const shared = job.skills.filter((s) => mySkills.has(s.toLowerCase()))
  if (shared.length) points.push(`${shared.length}/${job.skills.length} skills: ${shared.slice(0, 4).join(", ")}`)
  const min = p.expectations.minimum
  if (min !== undefined && min > job.pay.max) gaps.push("Their minimum pay is above your range")
  return { points, gaps }
}
