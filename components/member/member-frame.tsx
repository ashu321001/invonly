"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, BriefcaseBusinessIcon, FileTextIcon, SendIcon, GiftIcon, IdCardIcon, LayoutGridIcon, SettingsIcon, UserIcon, UsersIcon } from "lucide-react"
import { Avatar } from "@/components/brand/profile-card"
import { Wordmark } from "@/components/brand/wordmark"
import { PreviewControls } from "@/components/review/preview-controls"
import { ReviewIntro } from "@/components/review/review-frame"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatMemberNo } from "@/lib/format"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { useMemberHydrated } from "@/lib/store/member"
import { useRecruiterHydrated } from "@/lib/store/recruiter"
import { useOnboardingHydrated, useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewHydrated, useReviewStore } from "@/lib/store/review"
import { useNow } from "@/lib/use-now"
import { useAccountReady } from "@/lib/store/account"
import { useSyncSettings } from "@/lib/leads/sync"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/home", label: "Overview", short: "Home", icon: LayoutGridIcon },
  { href: "/matches", label: "Jobs for you", short: "Jobs", icon: BriefcaseBusinessIcon },
  { href: "/applications", label: "Applications", short: "Applied", icon: SendIcon, desktopOnly: true },
  { href: "/unlocks", label: "Recruiters", short: "Recruiters", icon: UsersIcon },
  { href: "/profile", label: "My profile", short: "Profile", icon: UserIcon },
  { href: "/card", label: "Recruiter view", short: "Card", icon: IdCardIcon, desktopOnly: true },
  { href: "/cv-report", label: "CV report", short: "CV", icon: FileTextIcon, desktopOnly: true },
  { href: "/invite", label: "Invite friends", short: "Invite", icon: GiftIcon, desktopOnly: true },
  { href: "/settings/privacy", label: "Privacy & settings", short: "Settings", icon: SettingsIcon, desktopOnly: true },
] as const

const NowContext = React.createContext<Date>(new Date(0))
/** The current time, shared by every member page (ticks each minute). */
export const useMemberNow = () => React.useContext(NowContext)

export function MemberFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  useSyncSettings()
  const hydrated = [useOnboardingHydrated(), useJoinHydrated(), useReviewHydrated(), useMemberHydrated(), useRecruiterHydrated(), useAccountReady()].every(Boolean)
  const now = useNow(60_000)
  const decision = useReviewStore((s) => s.decision)
  const memberNo = useReviewStore((s) => s.memberNo)
  const name = useJoinStore((s) => s.account?.name)?.trim() || "Member"
  const searchable = useOnboardingStore((s) => s.searchable)
  const ready = hydrated && now !== null
  const hasAccount = useJoinStore((s) => Boolean(s.account))
  const isMember = decision === "accepted"
  // Jobs and applications are open to anyone who applied, members or still in review
  const openPage = hasAccount && ["/matches", "/applications"].some((p) => pathname.startsWith(p))
  const show = isMember && ready
  // Back in the member area: any half-finished "edit from profile" is over
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  React.useEffect(() => {
    if (hydrated) setReturnTo(null)
  }, [hydrated, setReturnTo])

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <div className="flex min-h-dvh flex-1">
      {/* Desktop sidebar */}
      {show && (
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-hairline bg-surface/60 px-3 py-5 lg:flex">
          <Link href="/home" className="mx-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
            <Wordmark />
          </Link>
          <nav aria-label="Member" className="mt-8 flex-1">
            <ul className="grid gap-0.5">
              {nav.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active(href) ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9375rem] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
                      active(href) ? "bg-white/[0.07] text-fg" : "text-fg-muted hover:bg-white/[0.04] hover:text-fg"
                    )}
                  >
                    {active(href) && <span aria-hidden className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r-full bg-lime" />}
                    <Icon aria-hidden className={cn("size-[18px]", active(href) && "text-lime")} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3 rounded-xl border border-hairline bg-elevated/70 p-3">
            <Avatar name={name} className="size-9 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="flex items-center gap-1.5 text-xs text-fg-muted">
                <span aria-hidden className={cn("size-1.5 rounded-full", searchable ? "bg-positive" : "bg-warn")} />
                No. {formatMemberNo(memberNo ?? 128)} · {searchable ? "Visible" : "Paused"}
              </p>
            </div>
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phone and tablet top bar */}
        <header className={cn("sticky top-0 z-30 border-b border-hairline bg-bg/75 backdrop-blur-xl", show && "lg:hidden")}>
          <div className="flex h-14 items-center justify-between gap-4 page-x">
            <Link href="/home" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
              <Wordmark size="sm" />
            </Link>
            {show && (
              <div className="flex items-center gap-1">
                <Button asChild variant="ghost" size="icon-sm" aria-label="Invite friends">
                  <Link href="/invite">
                    <GiftIcon />
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="icon-sm" aria-label="Privacy and settings">
                  <Link href="/settings/privacy">
                    <SettingsIcon />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[68rem] flex-1 page-x pt-7 pb-32 md:pt-10 lg:px-10 lg:pt-12 lg:pb-20">
          {!ready ? (
            <div className="grid gap-4" aria-busy="true" aria-label="Loading">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
              </div>
            </div>
          ) : isMember || openPage ? (
            <NowContext value={now}>{children}</NowContext>
          ) : (
            <ReviewIntro eyebrow="Members only" title="This part is for members.">
              <p>Your dashboard opens once your profile is verified and accepted.</p>
              <Button asChild className="mt-4 w-fit">
                <Link href="/review">
                  See your review status <ArrowRightIcon />
                </Link>
              </Button>
            </ReviewIntro>
          )}
        </main>
      </div>

      {show && (
        <nav
          aria-label="Member"
          className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-hairline-strong bg-elevated/85 pb-[env(safe-area-inset-bottom)] shadow-float backdrop-blur-xl lg:hidden"
        >
          <ul className="grid grid-cols-4">
            {nav
              .filter((n) => !("desktopOnly" in n))
              .map(({ href, short, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active(href) ? "page" : undefined}
                    className={cn(
                      "flex flex-col items-center gap-1 py-2.5 text-[0.6875rem] font-medium outline-none focus-visible:bg-white/5",
                      active(href) ? "text-fg" : "text-fg-muted"
                    )}
                  >
                    <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active(href) && "bg-lime text-on-lime")}>
                      <Icon aria-hidden className="size-[18px]" />
                    </span>
                    {short}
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
      {eyebrow && <p className="text-sm font-semibold text-lime">{eyebrow}</p>}
      <h1 className={cn("font-display text-h1", eyebrow && "mt-2")}>{title}</h1>
      {children && <div className="mt-3 max-w-prose text-[1.0625rem] leading-relaxed text-fg-soft">{children}</div>}
    </header>
  )
}
