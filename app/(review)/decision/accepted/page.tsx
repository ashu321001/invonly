import type { Metadata } from "next"
import { AcceptedView } from "@/components/review/decision-views"

export const metadata: Metadata = {
  title: "Welcome to InvOnly",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function DecisionPage() {
  return <AcceptedView />
}
