import type { Metadata } from "next"
import Link from "next/link"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Your profile",
}

/** Placeholder until onboarding is built in step 3. */
export default function OnboardingCvPlaceholder() {
  return (
    <main className="mx-auto flex w-full max-w-[34rem] flex-1 flex-col page-x py-10">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center py-16">
        <Eyebrow rule tone="accent">
          Step 1 of 6 · Your CV
        </Eyebrow>
        <h1 className="mt-6 font-display text-h1">Onboarding starts here.</h1>
        <p className="mt-4 text-lede text-ink-soft">
          CV upload and the rest of your profile arrive in the next build step.
        </p>
        <Button asChild variant="outline" className="mt-10 w-fit">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  )
}
