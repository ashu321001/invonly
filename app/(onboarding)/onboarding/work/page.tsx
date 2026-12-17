import type { Metadata } from "next"
import { WorkStep } from "@/components/onboarding/steps/work-step"

export const metadata: Metadata = {
  title: "Your work",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <WorkStep />
}
