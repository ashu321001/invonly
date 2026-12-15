import type { Metadata } from "next"
import { NotNowView } from "@/components/review/decision-views"

export const metadata: Metadata = {
  title: "Your application",
}

export default function DecisionPage() {
  return <NotNowView />
}
