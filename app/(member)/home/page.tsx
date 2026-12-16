import type { Metadata } from "next"
import { HomeView } from "@/components/member/home-view"

export const metadata: Metadata = {
  title: "Home",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <HomeView />
}
