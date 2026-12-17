import type { Metadata } from "next"
import { JoinForm } from "./_components/join-form"

export const metadata: Metadata = {
  title: "Apply in 2 minutes",
  description: "Apply to InvOnly, the premium job portal for top performers. A person reviews every application. Free for candidates, with no spam calls.",
  alternates: { canonical: "/join" },
}

export default function JoinPage() {
  return <JoinForm />
}
