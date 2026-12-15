import type { Metadata } from "next"
import { InviteForm } from "./_components/invite-form"

export const metadata: Metadata = {
  title: "Your invite",
}

export default function JoinPage() {
  return <InviteForm />
}
