import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"
import { SignInButton } from "./sign-in-button"

const links = [
  { href: "#how", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#faq", label: "FAQ" },
  { href: "/hire", label: "For recruiters" },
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
                <a href={l.href} className="rounded-lg px-3 py-2 text-sm text-fg-muted transition-colors hover:bg-white/[0.05] hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <SignInButton />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/join/eligibility">Apply to join</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
