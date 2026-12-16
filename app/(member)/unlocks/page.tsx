import type { Metadata } from "next"
import { UnlocksView } from "@/components/member/unlocks-view"

export const metadata: Metadata = {
  title: "Who unlocked you",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <UnlocksView />
}
