import type { Metadata } from "next"
import { NewJobView } from "@/components/jobs/recruiter-jobs"

export const metadata: Metadata = {
  title: "Post a job",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <NewJobView />
}
