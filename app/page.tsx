import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Button } from "@/components/ui/button"

/** Placeholder until the landing page is built in step 2. */
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-prose flex-1 flex-col justify-center page-x py-24">
      <Wordmark size="lg" />
      <Eyebrow rule className="mt-10">
        By invitation
      </Eyebrow>
      <p className="mt-4 text-lede text-ink-soft">
        The landing page arrives in step 2. For now, the design system is ready to review.
      </p>
      <div className="mt-8">
        <Button asChild>
          <Link href="/design">View the design system</Link>
        </Button>
      </div>
    </main>
  )
}
