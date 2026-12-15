export const STEPS = [
  { id: "cv", title: "Your CV" },
  { id: "employment", title: "Current job" },
  { id: "pay", title: "Pay and notice" },
  { id: "preferences", title: "What you want" },
  { id: "expectations", title: "Pay and timing" },
  { id: "education", title: "Education and skills" },
  { id: "privacy", title: "Privacy" },
] as const

export type StepId = (typeof STEPS)[number]["id"]

export const stepHref = (id: StepId) => `/onboarding/${id}`

export function stepFromPath(pathname: string): number {
  const slug = pathname.split("/")[2]
  const i = STEPS.findIndex((s) => s.id === slug)
  return i === -1 ? 0 : i
}

export const nextStep = (id: StepId): StepId | null => {
  const i = STEPS.findIndex((s) => s.id === id)
  return STEPS[i + 1]?.id ?? null
}

export const prevStep = (id: StepId): StepId | null => {
  const i = STEPS.findIndex((s) => s.id === id)
  return i > 0 ? STEPS[i - 1].id : null
}
