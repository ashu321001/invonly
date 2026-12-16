import type { Metadata } from "next"
import { ExpectationsStep } from "@/components/onboarding/steps/expectations-step"

export const metadata: Metadata = {
  title: "Pay and timing",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <ExpectationsStep />
}
