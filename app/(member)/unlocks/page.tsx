import type { Metadata } from "next"
import { UnlocksView } from "@/components/member/unlocks-view"

export const metadata: Metadata = {
  title: "Who unlocked you",
}

export default function Page() {
  return <UnlocksView />
}
