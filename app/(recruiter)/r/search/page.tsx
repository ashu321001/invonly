import type { Metadata } from "next"
import { SearchView } from "@/components/recruiter/search-view"

export const metadata: Metadata = {
  title: "Search",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <SearchView />
}
