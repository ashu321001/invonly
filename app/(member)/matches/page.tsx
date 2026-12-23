import type { Metadata } from "next"
import { MemberJobsView } from "@/components/member/jobs-view"

export const metadata: Metadata = {
  title: "Jobs for you",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <MemberJobsView initialTab="for-you" />
}
