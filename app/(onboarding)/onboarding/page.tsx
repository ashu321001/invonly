import { redirect } from "next/navigation"

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function OnboardingIndex() {
  redirect("/onboarding/work")
}
