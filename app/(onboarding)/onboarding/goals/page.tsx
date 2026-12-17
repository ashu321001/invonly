import type { Metadata } from "next"
import { GoalsStep } from "@/components/onboarding/steps/goals-step"

export const metadata: Metadata = {
  title: "What you want",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <GoalsStep />
}
