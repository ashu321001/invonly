import type { Metadata } from "next"
import { EmploymentStep } from "@/components/onboarding/steps/employment-step"

export const metadata: Metadata = {
  title: "Current job",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <EmploymentStep />
}
