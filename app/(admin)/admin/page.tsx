import type { Metadata } from "next"
import { CandidateQueue } from "@/components/admin/candidate-queue"

export const metadata: Metadata = { title: "Applications" }

// Everything here is loaded for the signed-in admin in the browser
export const instant = false

export default function Page() {
  return <CandidateQueue />
}
