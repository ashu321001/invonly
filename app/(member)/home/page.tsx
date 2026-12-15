import type { Metadata } from "next"
import Link from "next/link"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Home",
}

/** Placeholder until the member area is built in step 5. */
export default function MemberHomePlaceholder() {
  return (
    <main className="mx-auto flex w-full max-w-[34rem] flex-1 flex-col page-x py-10">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center py-16">
        <Eyebrow rule tone="accent">
          Member area
        </Eyebrow>
        <h1 className="mt-6 font-display text-h1">Your home is being built.</h1>
        <p className="mt-4 text-lede text-ink-soft">
          Profile status, views and unlocks, preference freshness and your CV report arrive in the next build step.
        </p>
        <Button asChild variant="outline" className="mt-10 w-fit">
          <Link href="/decision/accepted">Back to your membership card</Link>
        </Button>
      </div>
    </main>
  )
}
