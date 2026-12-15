import type { Metadata } from "next"
import { VerifyFlow } from "@/components/review/verify-flow"

export const metadata: Metadata = {
  title: "Verify where you work",
}

export default function VerifyPage() {
  return <VerifyFlow />
}
