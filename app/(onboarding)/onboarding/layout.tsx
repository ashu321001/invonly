import type { Metadata } from "next"

// Signed-in areas: keep them out of search results
export const metadata: Metadata = { robots: { index: false, follow: false } }

import { OnboardingFrame } from "@/components/onboarding/onboarding-frame"

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <OnboardingFrame>{children}</OnboardingFrame>
}
