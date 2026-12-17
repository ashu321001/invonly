import type { Metadata } from "next"

// Signed-in areas: keep them out of search results
export const metadata: Metadata = { robots: { index: false, follow: false } }

import { Suspense } from "react"
import { RecruiterFrame } from "@/components/recruiter/recruiter-frame"

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  // The frame reads the URL (active nav, candidate ids), which on dynamic
  // routes is only known at request time; prerender a blank shell instead.
  return (
    <Suspense fallback={<div className="min-h-dvh flex-1" aria-busy="true" />}>
      <RecruiterFrame>{children}</RecruiterFrame>
    </Suspense>
  )
}
