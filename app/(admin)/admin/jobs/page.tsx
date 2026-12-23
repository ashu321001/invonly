import type { Metadata } from "next"
import { JobsPanel } from "@/components/admin/jobs-panel"

export const metadata: Metadata = { title: "Jobs" }

export const instant = false

export default function Page() {
  return <JobsPanel />
}
