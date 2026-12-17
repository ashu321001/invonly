/**
 * Onboarding is two short screens, then work-email verification. Everything
 * else is optional and lives in "Complete your profile" (EXTRA_STEPS), reached
 * from the review page, the CV report and the member profile.
 */
export const STEPS = [
  { id: "work", title: "Your work" },
  { id: "goals", title: "What you want" },
] as const

export const EXTRA_STEPS = [
  { id: "cv", title: "Your CV" },
  { id: "education", title: "Education and skills" },
  { id: "pay", title: "Pay details" },
  { id: "expectations", title: "Why you’d move" },
  { id: "preferences", title: "Kinds of company" },
  { id: "employment", title: "Current job" },
  { id: "privacy", title: "Privacy" },
] as const

/** Shown in the progress as the last step, after the two screens */
export const VERIFY_STEP = { id: "verify", title: "Verify your work email" } as const

export type CoreStepId = (typeof STEPS)[number]["id"]
export type StepId = CoreStepId | (typeof EXTRA_STEPS)[number]["id"]

export const ALL_STEP_IDS: StepId[] = [...STEPS.map((s) => s.id), ...EXTRA_STEPS.map((s) => s.id)]

export const isCoreStep = (id: string): id is CoreStepId => STEPS.some((s) => s.id === id)

export const stepHref = (id: StepId) => `/onboarding/${id}`

export function stepFromPath(pathname: string): StepId | null {
  const slug = pathname.split("/")[2]
  return (ALL_STEP_IDS as string[]).includes(slug) ? (slug as StepId) : null
}

export const nextStep = (id: StepId): StepId | null => {
  const i = STEPS.findIndex((s) => s.id === id)
  return i === -1 ? null : (STEPS[i + 1]?.id ?? null)
}

export const prevStep = (id: StepId): StepId | null => {
  const i = STEPS.findIndex((s) => s.id === id)
  return i > 0 ? STEPS[i - 1].id : null
}
