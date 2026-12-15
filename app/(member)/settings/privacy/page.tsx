import type { Metadata } from "next"
import { PrivacySettingsView } from "@/components/member/privacy-settings-view"

export const metadata: Metadata = {
  title: "Privacy settings",
}

export default function Page() {
  return <PrivacySettingsView />
}
