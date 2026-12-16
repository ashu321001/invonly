import type { Metadata } from "next"
import { PayStep } from "@/components/onboarding/steps/pay-step"

export const metadata: Metadata = {
  title: "Pay and notice",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <PayStep />
}
