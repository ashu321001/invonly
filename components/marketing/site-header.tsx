import Link from "next/link"
import { BriefcaseBusinessIcon } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"
import { SignInButton } from "./sign-in-button"

const links = [
  { href: "/jobs", label: "Jobs" },
  { href: "/#how", label: "How it works" },
  { href: "/#privacy", label: "Privacy" },
  { href: "/#faq", label: "FAQ" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between gap-6 page-x">
        <Link href="/" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-lg px-3 py-2 text-sm text-fg-muted transition-colors hover:bg-white/[0.05] hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <Link
            href="/hire"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 text-sm font-medium text-lime transition-colors outline-none hover:border-lime/70 hover:bg-lime/15 focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <BriefcaseBusinessIcon aria-hidden className="size-4" />
            <span className="sm:hidden">Recruiters</span>
            <span className="hidden sm:inline">For recruiters</span>
          </Link>
          <SignInButton />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/join">Apply to join</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
