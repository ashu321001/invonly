import type { Metadata } from "next"
import { RecruiterQueue } from "@/components/admin/recruiter-queue"

export const metadata: Metadata = { title: "Recruiters" }

export const instant = false

export default function Page() {
  return <RecruiterQueue />
}
