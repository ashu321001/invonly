import type { Metadata } from "next"
import { UpdatesPanel } from "@/components/admin/updates-panel"

export const metadata: Metadata = { title: "Updates & export" }

export const instant = false

export default function Page() {
  return <UpdatesPanel />
}
