import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"

/** Header for the recruiter-facing pages. */
export function HireHeader({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between gap-6 page-x">
        <Link href="/hire" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
          <Wordmark />
          <span className="rounded-full border border-hairline-strong px-2 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-fg-soft">
            Recruiters
          </span>
        </Link>
        {!minimal && (
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {[
                ["#how", "How it works"],
                ["#pricing", "Pricing"],
                ["#faq", "FAQ"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="rounded-lg px-3 py-2 text-sm text-fg-muted transition-colors hover:bg-white/[0.05] hover:text-fg">
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/" className="rounded-lg px-3 py-2 text-sm text-fg-muted transition-colors hover:bg-white/[0.05] hover:text-fg">
                  For candidates
                </Link>
              </li>
            </ul>
          </nav>
        )}
        <div className="flex items-center gap-1.5">
          <Button asChild variant="ghost" size="sm">
            <Link href="/r/search">Sign in</Link>
          </Button>
          {!minimal && (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/hire/sign-up">Get verified</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
