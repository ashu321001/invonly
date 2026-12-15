import type { Metadata } from "next"
import { AcceptedView } from "@/components/review/decision-views"

export const metadata: Metadata = {
  title: "Welcome to InvOnly",
}

export default function DecisionPage() {
  return <AcceptedView />
}
