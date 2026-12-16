import type { Metadata } from "next"
import { VerifyFlow } from "@/components/review/verify-flow"

export const metadata: Metadata = {
  title: "Verify where you work",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function VerifyPage() {
  return <VerifyFlow />
}
