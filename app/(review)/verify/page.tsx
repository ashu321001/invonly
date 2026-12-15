import type { Metadata } from "next"
import Link from "next/link"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Verify your workplace",
}

/** Placeholder until verification and review are built in step 4. */
export default function VerifyPlaceholder() {
  return (
    <main className="mx-auto flex w-full max-w-[34rem] flex-1 flex-col page-x py-10">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center py-16">
        <Eyebrow rule tone="accent">
          Profile submitted
        </Eyebrow>
        <h1 className="mt-6 font-display text-h1">Next, verify where you work.</h1>
        <p className="mt-4 text-lede text-ink-soft">
          Work or college email verification and your review status arrive in the next build step.
        </p>
        <Button asChild variant="outline" className="mt-10 w-fit">
          <Link href="/onboarding/privacy">Back to your profile</Link>
        </Button>
      </div>
    </main>
  )
}
