import type { Discipline, EligibilityAnswers, ExperienceBand, LocationPreference } from "@/types"

type Question<K extends keyof EligibilityAnswers, V extends string> = {
  key: K
  title: string
  help: string
  options: { value: V; label: string; description?: string }[]
}

export const experienceQuestion: Question<"experience", ExperienceBand> = {
  key: "experience",
  title: "How many years have you worked full-time?",
  help: "Count from your first full-time role after college. Every stage is welcome.",
  options: [
    { value: "under-2", label: "Less than 2 years" },
    { value: "2-5", label: "2 to 5 years" },
    { value: "5-8", label: "5 to 8 years" },
    { value: "8-12", label: "8 to 12 years" },
    { value: "12-plus", label: "More than 12 years" },
  ],
}

export const disciplineQuestion: Question<"discipline", Discipline> = {
  key: "discipline",
  title: "What do you do?",
  help: "Pick the one closest to your current role.",
  options: [
    { value: "product", label: "Product management", description: "PM, Senior PM, Group PM" },
    { value: "engineering", label: "Software engineering", description: "Backend, frontend, mobile, platform, SRE" },
    { value: "data-ml", label: "Data and ML engineering", description: "Data platforms, ML systems, applied ML" },
    { value: "eng-management", label: "Engineering management", description: "Leading a team of engineers" },
    { value: "other", label: "Something else", description: "Design, marketing, sales, operations…" },
  ],
}

export const locationQuestion: Question<"location", LocationPreference> = {
  key: "location",
  title: "Where are you open to working?",
  help: "Anywhere in India or abroad. You’ll pick exact cities later.",
  options: [
    { value: "india", label: "In India" },
    { value: "abroad", label: "Outside India" },
    { value: "both", label: "Both, or remote" },
  ],
}

export const eligibilityQuestions = [experienceQuestion, disciplineQuestion, locationQuestion] as const

export type NotYetReason = {
  key: keyof EligibilityAnswers
  title: string
  body: string
}

/**
 * Returns the reasons someone isn't eligible yet; an empty list means eligible.
 * Experience and location never rule anyone out: every profile is reviewed by
 * a person instead. Only the discipline is checked, because the pool is for
 * product and engineering roles.
 */
export function checkEligibility(a: EligibilityAnswers): NotYetReason[] {
  const reasons: NotYetReason[] = []
  if (a.discipline === "other") {
    reasons.push({
      key: "discipline",
      title: "Product and engineering, for now",
      body: "We’re starting with product, engineering, data and engineering leadership roles, and will add more over time.",
    })
  }
  return reasons
}

export const isComplete = (a: EligibilityAnswers) => Boolean(a.experience && a.discipline && a.location)
