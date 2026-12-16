import { Suspense } from "react"
import type { Metadata } from "next"
import { CandidateReview } from "@/components/admin/candidate-review"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Application" }

export const instant = false

export default function Page() {
  // The id is only known at request time, so useParams suspends
  return (
    <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
      <CandidateReview />
    </Suspense>
  )
}
