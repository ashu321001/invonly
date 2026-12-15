import type { Metadata } from "next"
import { ReviewStatus } from "@/components/review/review-status"

export const metadata: Metadata = {
  title: "Your review",
}

export default function ReviewPage() {
  return <ReviewStatus />
}
