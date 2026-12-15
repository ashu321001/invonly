import type { Metadata } from "next"
import { PayStep } from "@/components/onboarding/steps/pay-step"

export const metadata: Metadata = {
  title: "Pay and notice",
}

export default function Page() {
  return <PayStep />
}
