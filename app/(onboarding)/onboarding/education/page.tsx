import type { Metadata } from "next"
import { EducationStep } from "@/components/onboarding/steps/education-step"

export const metadata: Metadata = {
  title: "Education and skills",
}

export default function Page() {
  return <EducationStep />
}
