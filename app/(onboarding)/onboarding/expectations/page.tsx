import type { Metadata } from "next"
import { ExpectationsStep } from "@/components/onboarding/steps/expectations-step"

export const metadata: Metadata = {
  title: "Pay and timing",
}

export default function Page() {
  return <ExpectationsStep />
}
