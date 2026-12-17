import type { Metadata } from "next"
import { JoinForm } from "./_components/join-form"

export const metadata: Metadata = {
  title: "Create your profile",
  description: "Join InvOnly free. Verified recruiters find you, and your contact details stay locked until you’re unlocked.",
}

export default function JoinPage() {
  return <JoinForm />
}
