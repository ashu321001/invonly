import type { Metadata } from "next"
import { CompanyView } from "@/components/recruiter/company-view"

export const metadata: Metadata = {
  title: "Company",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <CompanyView />
}
