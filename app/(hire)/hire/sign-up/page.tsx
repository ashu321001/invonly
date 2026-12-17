import type { Metadata } from "next"
import { HireHeader } from "@/components/recruiter/hire-header"
import { RecruiterSignUp } from "@/components/recruiter/sign-up-flow"

export const metadata: Metadata = {
  title: "Request early access",
  description: "Request early access to InvOnly’s verified talent pool. Every company is verified by hand.",
}

export default function Page() {
  return (
    <>
      <HireHeader minimal />
      <main className="mx-auto w-full max-w-[36rem] flex-1 page-x py-10 pb-24 md:py-16">
        <RecruiterSignUp />
      </main>
    </>
  )
}
