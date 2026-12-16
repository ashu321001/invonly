import type { Metadata } from "next"
import { PreferencesStep } from "@/components/onboarding/steps/preferences-step"

export const metadata: Metadata = {
  title: "What you want",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <PreferencesStep />
}
