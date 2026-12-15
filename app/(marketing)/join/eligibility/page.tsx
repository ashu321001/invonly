import type { Metadata } from "next"
import { EligibilityFlow } from "./_components/eligibility-flow"

export const metadata: Metadata = {
  title: "Three quick questions",
}

export default function EligibilityPage() {
  return <EligibilityFlow />
}
