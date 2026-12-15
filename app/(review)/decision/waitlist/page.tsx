import type { Metadata } from "next"
import { WaitlistView } from "@/components/review/decision-views"

export const metadata: Metadata = {
  title: "You’re on the waitlist",
}

export default function DecisionPage() {
  return <WaitlistView />
}
