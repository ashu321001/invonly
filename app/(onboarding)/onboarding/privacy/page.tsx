import type { Metadata } from "next"
import { PrivacyStep } from "@/components/onboarding/steps/privacy-step"

export const metadata: Metadata = {
  title: "Privacy",
}

export default function Page() {
  return <PrivacyStep />
}
