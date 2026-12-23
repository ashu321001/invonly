import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto grid w-full max-w-page gap-8 page-x py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark size="sm" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
            The premium job portal for top performers, for roles in India and abroad. Free for candidates.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-fg">For candidates</p>
          <ul className="mt-3 grid gap-2 text-fg-muted">
            <li>
              <Link href="/join" className="hover:text-fg">Apply to join</Link>
            </li>
            <li>
              <Link href="/jobs" className="hover:text-fg">Browse jobs</Link>
            </li>
            <li>Free, always</li>
            <li>Contact locked until unlock</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-fg">For recruiters</p>
          <ul className="mt-3 grid gap-2 text-fg-muted">
            <li>
              <Link href="/hire" className="hover:text-fg">Hire on InvOnly</Link>
            </li>
            <li>
              <Link href="/r/jobs/new" className="hover:text-fg">Post a job, free</Link>
            </li>
            <li>
              <Link href="/hire/sign-up" className="hover:text-fg">Get verified access</Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-fg">Recruiter sign in</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center gap-x-5 gap-y-2 page-x py-5 text-xs text-fg-muted">
          <span>© 2026 InvOnly</span>
          <Link href="/privacy" className="hover:text-fg">Privacy</Link>
          <Link href="/terms" className="hover:text-fg">Terms</Link>
          <a href="mailto:hello@invonly.in" className="hover:text-fg">hello@invonly.in</a>
        </div>
      </div>
    </footer>
  )
}
