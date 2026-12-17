import type { Metadata } from "next"

// Signed-in areas: keep them out of search results
export const metadata: Metadata = { robots: { index: false, follow: false } }

import { MemberFrame } from "@/components/member/member-frame"

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return <MemberFrame>{children}</MemberFrame>
}
