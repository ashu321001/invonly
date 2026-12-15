import { OnboardingFrame } from "@/components/onboarding/onboarding-frame"

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <OnboardingFrame>{children}</OnboardingFrame>
}
