import type { Metadata } from "next"
import { CvStep } from "@/components/onboarding/steps/cv-step"

export const metadata: Metadata = {
  title: "Your CV",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <CvStep />
}
