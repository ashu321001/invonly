import type { Metadata } from "next"

// Signed-in areas: keep them out of search results
export const metadata: Metadata = { robots: { index: false, follow: false } }

import { ReviewFrame } from "@/components/review/review-frame"

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return <ReviewFrame>{children}</ReviewFrame>
}
