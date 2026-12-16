import type { Metadata } from "next"
import { ProfileView } from "@/components/member/profile-view"

export const metadata: Metadata = {
  title: "Profile",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <ProfileView />
}
