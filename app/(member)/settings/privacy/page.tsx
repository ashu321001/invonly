import type { Metadata } from "next"
import { PrivacySettingsView } from "@/components/member/privacy-settings-view"

export const metadata: Metadata = {
  title: "Privacy settings",
}

// The frame shows pages only once saved progress loads in the browser,
// so there is nothing to validate at prerender time.
export const instant = false

export default function Page() {
  return <PrivacySettingsView />
}
