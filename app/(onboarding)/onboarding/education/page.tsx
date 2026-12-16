import type { Metadata } from "next"
import { EducationStep } from "@/components/onboarding/steps/education-step"

export const metadata: Metadata = {
  title: "Education and skills",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <EducationStep />
}
