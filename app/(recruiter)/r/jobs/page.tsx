import type { Metadata } from "next"
import { RecruiterJobsView } from "@/components/jobs/recruiter-jobs"

export const metadata: Metadata = {
  title: "Jobs",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <RecruiterJobsView />
}
