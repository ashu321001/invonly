import type { CityPreference, Discipline, EligibilityAnswers, ExperienceBand } from "@/types"

type Question<K extends keyof EligibilityAnswers, V extends string> = {
  key: K
  title: string
  help: string
  options: { value: V; label: string; description?: string }[]
}

export const experienceQuestion: Question<"experience", ExperienceBand> = {
  key: "experience",
  title: "How many years have you worked full-time?",
  help: "Count from your first full-time role after college. Internships don’t count.",
  options: [
    { value: "under-2", label: "Less than 2 years" },
    { value: "2-4", label: "2 to 4 years" },
    { value: "4-6", label: "4 to 6 years" },
    { value: "6-8", label: "6 to 8 years" },
    { value: "8-plus", label: "More than 8 years" },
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

export const cityQuestion: Question<"city", CityPreference> = {
  key: "city",
  title: "Where would you like to work?",
  help: "Most roles are hybrid, a few days a week in the office.",
  options: [
    { value: "bengaluru", label: "Bengaluru" },
    { value: "gurgaon", label: "Gurgaon or Delhi NCR" },
    { value: "either", label: "Either, I’m open to moving" },
    { value: "elsewhere", label: "Somewhere else in India or abroad" },
  ],
}

export const eligibilityQuestions = [experienceQuestion, disciplineQuestion, cityQuestion] as const

export type NotYetReason = {
  key: keyof EligibilityAnswers
  title: string
  body: string
}

/** Returns the reasons someone isn't eligible yet; an empty list means eligible. */
export function checkEligibility(a: EligibilityAnswers): NotYetReason[] {
  const reasons: NotYetReason[] = []
  if (a.experience === "under-2") {
    reasons.push({
      key: "experience",
      title: "We start at two years’ experience",
      body: "Members are 2 to 8 years into their careers, because that’s who the recruiters searching our pool are hiring.",
    })
  }
  if (a.experience === "8-plus") {
    reasons.push({
      key: "experience",
      title: "A senior circle is coming",
      body: "For now we’re focused on 2 to 8 years. We’re planning a separate circle for senior and leadership roles.",
    })
  }
  if (a.discipline === "other") {
    reasons.push({
      key: "discipline",
      title: "Product and engineering, for now",
      body: "We’re starting with product, engineering, data and engineering leadership roles, and will add more over time.",
    })
  }
  if (a.city === "elsewhere") {
    reasons.push({
      key: "city",
      title: "Bengaluru and Gurgaon first",
      body: "The recruiters searching our pool hire in these two cities today. More cities will follow as we grow.",
    })
  }
  return reasons
}

export const isComplete = (a: EligibilityAnswers) => Boolean(a.experience && a.discipline && a.city)
