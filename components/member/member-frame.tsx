"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, HomeIcon, IdCardIcon, SettingsIcon, UnlockIcon, UserIcon } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { PreviewControls } from "@/components/review/preview-controls"
import { ReviewIntro } from "@/components/review/review-frame"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useJoinHydrated } from "@/lib/store/join"
import { useMemberHydrated } from "@/lib/store/member"
import { useOnboardingHydrated, useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewHydrated, useReviewStore } from "@/lib/store/review"
import { useNow } from "@/lib/use-now"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/home", label: "Home", icon: HomeIcon },
  { href: "/card", label: "Your card", icon: IdCardIcon },
  { href: "/unlocks", label: "Unlocks", icon: UnlockIcon },
  { href: "/profile", label: "Profile", icon: UserIcon },
] as const

const NowContext = React.createContext<Date>(new Date(0))
/** The current time, shared by every member page (ticks each minute). */
export const useMemberNow = () => React.useContext(NowContext)

export function MemberFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hydrated = [useOnboardingHydrated(), useJoinHydrated(), useReviewHydrated(), useMemberHydrated()].every(Boolean)
  const now = useNow(60_000)
  const decision = useReviewStore((s) => s.decision)
  const ready = hydrated && now !== null
  const isMember = decision === "accepted"
  // Back in the member area: any half-finished "edit from profile" is over
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  React.useEffect(() => {
    if (hydrated) setReturnTo(null)
  }, [hydrated, setReturnTo])

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-6 page-x py-3.5">
          <Link href="/home" className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
            <Wordmark />
          </Link>
          {isMember && ready && (
            <nav aria-label="Member" className="hidden flex-1 md:block">
              <ul className="flex justify-center gap-1">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn(
                        "rounded-full px-4 py-2 text-[0.9375rem] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/20",
                        active(n.href) ? "bg-bone text-ink" : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {isMember && ready && (
            <Button asChild variant="ghost" size="icon" aria-label="Privacy settings">
              <Link href="/settings/privacy">
                <SettingsIcon />
              </Link>
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[44rem] flex-1 page-x pt-8 pb-32 md:pt-14 md:pb-24">
        {!ready ? (
          <div className="grid gap-4" aria-busy="true" aria-label="Loading">
            <Skeleton className="h-4 w-32 bg-bone" />
            <Skeleton className="h-10 w-3/4 bg-bone" />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Skeleton className="h-28 bg-bone" />
              <Skeleton className="h-28 bg-bone" />
            </div>
          </div>
        ) : isMember ? (
          <NowContext value={now}>{children}</NowContext>
        ) : (
          <ReviewIntro eyebrow="Members only" title="This part is for members.">
            <p>Your member area opens once your profile is accepted.</p>
            <Button asChild className="mt-4 w-fit">
              <Link href="/review">
                See your review status <ArrowRightIcon />
              </Link>
            </Button>
          </ReviewIntro>
        )}
      </main>

      {isMember && ready && (
        <nav
          aria-label="Member"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <ul className="grid grid-cols-4">
            {nav.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-xs outline-none focus-visible:bg-bone",
                    active(href) ? "text-ink" : "text-ink-muted"
                  )}
                >
                  <Icon aria-hidden className={cn("size-5", active(href) && "text-oxblood")} />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {ready && <PreviewControls area="member" />}
    </div>
  )
}

/** Page heading for member screens. */
export function MemberHeading({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header>
      {eyebrow && <p className="text-eyebrow font-medium text-ink-muted uppercase">{eyebrow}</p>}
      <h1 className={cn("font-display text-h1", eyebrow && "mt-3")}>{title}</h1>
      {children && <div className="mt-3 max-w-prose text-[1.0625rem] leading-relaxed text-ink-soft">{children}</div>}
    </header>
  )
}
