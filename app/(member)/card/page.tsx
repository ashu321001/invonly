import type { Metadata } from "next"
import { CardView } from "@/components/member/card-view"

export const metadata: Metadata = {
  title: "How recruiters see you",
}

export default function Page() {
  return <CardView />
}
