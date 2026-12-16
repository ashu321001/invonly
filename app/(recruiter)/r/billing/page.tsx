import type { Metadata } from "next"
import { BillingView } from "@/components/recruiter/billing-view"

export const metadata: Metadata = {
  title: "Credits and plan",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <BillingView />
}
