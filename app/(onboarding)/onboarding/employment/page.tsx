import type { Metadata } from "next"
import { EmploymentStep } from "@/components/onboarding/steps/employment-step"

export const metadata: Metadata = {
  title: "Current job",
}

export default function Page() {
  return <EmploymentStep />
}
