import type { Metadata } from "next"
import { UnlockedView } from "@/components/recruiter/unlocked-view"

export const metadata: Metadata = {
  title: "Unlocked",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <UnlockedView />
}
