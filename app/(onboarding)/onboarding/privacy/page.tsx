import type { Metadata } from "next"
import { PrivacyStep } from "@/components/onboarding/steps/privacy-step"

export const metadata: Metadata = {
  title: "Privacy",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <PrivacyStep />
}
