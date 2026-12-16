import type { Metadata } from "next"
import { SavedView } from "@/components/recruiter/saved-view"

export const metadata: Metadata = {
  title: "Saved searches",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <SavedView />
}
