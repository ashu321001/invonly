import type { Metadata } from "next"
import { TeamView } from "@/components/recruiter/team-view"

export const metadata: Metadata = {
  title: "Team",
}

// The frame shows pages only once saved state loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <TeamView />
}
