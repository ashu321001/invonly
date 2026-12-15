import Link from "next/link"
import { XIcon } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"

/** A quiet frame for the join flow: no navigation, just the task. */
export default function JoinLayout({ children }: LayoutProps<"/join">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-page items-center justify-between page-x py-5">
        <Link href="/" className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
          <Wordmark />
        </Link>
        <Button asChild variant="ghost" size="icon-sm" aria-label="Close and return home">
          <Link href="/">
            <XIcon />
          </Link>
        </Button>
      </header>
      <main className="mx-auto flex w-full max-w-[34rem] flex-1 flex-col page-x pt-6 pb-16 md:pt-14">
        {children}
      </main>
    </div>
  )
}
