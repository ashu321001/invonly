import type { Metadata } from "next"
import { InvitesPanel } from "@/components/admin/invites-panel"

export const metadata: Metadata = { title: "Invite codes" }

export const instant = false

export default function Page() {
  return <InvitesPanel />
}
