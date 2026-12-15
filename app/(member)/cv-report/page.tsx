import type { Metadata } from "next"
import { CvReportView } from "@/components/member/cv-report-view"

export const metadata: Metadata = {
  title: "CV report",
}

export default function Page() {
  return <CvReportView />
}
