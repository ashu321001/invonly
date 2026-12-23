import { Suspense } from "react"
import type { Metadata } from "next"
import { RecruiterJobView } from "@/components/jobs/recruiter-jobs"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Job",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  // Job ids are only known at request time, so useParams suspends
  return (
    <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
      <RecruiterJobView />
    </Suspense>
  )
}
