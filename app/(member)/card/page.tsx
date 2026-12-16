import type { Metadata } from "next"
import { CardView } from "@/components/member/card-view"

export const metadata: Metadata = {
  title: "How recruiters see you",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <CardView />
}
