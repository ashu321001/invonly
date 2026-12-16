import { Suspense } from "react"
import type { Metadata } from "next"
import { AdminFrame } from "@/components/admin/admin-frame"

export const metadata: Metadata = {
  title: { template: "%s · Admin · InvOnly", default: "Admin · InvOnly" },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // The frame reads the URL, which on the application page is only known at request time
  return (
    <Suspense fallback={<div className="min-h-dvh flex-1" aria-busy="true" />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  )
}
