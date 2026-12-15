import type { Metadata } from "next"
import { CvStep } from "@/components/onboarding/steps/cv-step"

export const metadata: Metadata = {
  title: "Your CV",
}

export default function Page() {
  return <CvStep />
}
