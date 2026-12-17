import type { Metadata } from "next"
import { JoinForm } from "./_components/join-form"

export const metadata: Metadata = {
  title: "Create your profile",
  description: "Join InvOnly free in about three minutes. Verified recruiters find you, and your contact details stay locked until one unlocks you.",
  alternates: { canonical: "/join" },
}

export default function JoinPage() {
  return <JoinForm />
}
