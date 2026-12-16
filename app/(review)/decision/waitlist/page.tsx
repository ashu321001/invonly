import type { Metadata } from "next"
import { WaitlistView } from "@/components/review/decision-views"

export const metadata: Metadata = {
  title: "You’re on the waitlist",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function DecisionPage() {
  return <WaitlistView />
}
