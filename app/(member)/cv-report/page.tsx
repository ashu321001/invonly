import type { Metadata } from "next"
import { CvReportView } from "@/components/member/cv-report-view"

export const metadata: Metadata = {
  title: "CV report",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <CvReportView />
}
