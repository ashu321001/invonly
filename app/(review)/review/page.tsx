import type { Metadata } from "next"
import { ReviewStatus } from "@/components/review/review-status"

export const metadata: Metadata = {
  title: "Your review",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function ReviewPage() {
  return <ReviewStatus />
}
