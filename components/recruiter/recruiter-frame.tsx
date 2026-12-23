"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowRightIcon,
  BookmarkIcon,
  BriefcaseBusinessIcon,
  BuildingIcon,
  ClockIcon,
  CoinsIcon,
  KanbanSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react"
import { Avatar } from "@/components/brand/profile-card"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useJoinHydrated } from "@/lib/store/join"
import { useOnboardingHydrated } from "@/lib/store/onboarding"
import { useRecruiterHydrated, useRecruiterStore } from "@/lib/store/recruiter"
import { useReviewHydrated } from "@/lib/store/review"
import { useNow } from "@/lib/use-now"
import { cn } from "@/lib/utils"
import { useAccountReady, useAccountStore } from "@/lib/store/account"
import { useLiveRecruiter } from "@/lib/store/recruiter-live"
import { RecruiterPreview } from "./recruiter-preview"

const nav = [
  { href: "/r/jobs", label: "Jobs", icon: BriefcaseBusinessIcon },
  { href: "/r/search", label: "Search", icon: SearchIcon },
  { href: "/r/unlocked", label: "Candidates", icon: KanbanSquareIcon },
  { href: "/r/saved", label: "Saved searches", short: "Saved", icon: BookmarkIcon, desktopOnly: true },
  { href: "/r/billing", label: "Credits", icon: CoinsIcon },
  { href: "/r/team", label: "Team", icon: UsersIcon, desktopOnly: true, demoOnly: true },
  { href: "/r/settings", label: "Company", icon: BuildingIcon, desktopOnly: true },
] as const

const NowContext = React.createContext<Date>(new Date(0))
export const useRecruiterNow = () => React.useContext(NowContext)

export function RecruiterFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hydrated = [useRecruiterHydrated(), useOnboardingHydrated(), useJoinHydrated(), useReviewHydrated(), useAccountReady()].every(Boolean)
  const now = useNow(60_000)
  const { account, company, verification, credits, plan, live } = useRecruiterStore()
  const me = useAccountStore((s) => s.me)
  const loadLive = useLiveRecruiter((s) => s.load)
  const liveSite = me?.mode === "live" && me.recruiter?.status === "verified"
  React.useEffect(() => {
    if (liveSite) void loadLive()
  }, [liveSite, loadLive])
  const navItems = nav.filter((n) => !(live && "demoOnly" in n))
  const ready = hydrated && now !== null
  const show = ready && verification === "verified"
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`) || (href === "/r/search" && pathname.startsWith("/r/candidates"))

  const creditPill = (
    <Link
      href="/r/billing"
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline-strong bg-white/[0.03] px-3 text-sm outline-none hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/30"
      aria-label={`${credits} credits. Credits and plan`}
    >
      <CoinsIcon aria-hidden className="size-4 text-lime" />
      <span className="font-semibold tabular-nums">{credits}</span>
      <span className="text-fg-muted">{plan || live ? "credits" : "· no plan"}</span>
    </Link>
  )

  return (
    <div className="flex min-h-dvh flex-1">
      {show && (
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-hairline bg-surface/60 px-3 py-5 lg:flex">
          <Link href="/r/search" className="mx-2 flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
            <Wordmark />
            <span className="rounded-full border border-hairline-strong px-2 py-0.5 text-[0.625rem] font-semibold text-fg-soft">Recruiters</span>
          </Link>
          <nav aria-label="Recruiter" className="mt-8 flex-1">
            <ul className="grid gap-0.5">
              {navItems.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active(href) ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9375rem] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/30",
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
          <div className="mb-3 px-1">{creditPill}</div>
          <div className="flex items-center gap-3 rounded-xl border border-hairline bg-elevated/70 p-3">
            <Avatar name={account?.name ?? "R"} className="size-9 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{account?.name}</p>
              <p className="flex items-center gap-1 truncate text-xs text-fg-muted">
                <ShieldCheckIcon aria-hidden className="size-3.5 text-positive" /> {company?.name}
              </p>
            </div>
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={cn("sticky top-0 z-30 border-b border-hairline bg-bg/75 backdrop-blur-xl", show && "lg:hidden")}>
          <div className="flex h-14 items-center justify-between gap-3 page-x">
            <Link href={show ? "/r/search" : "/hire"} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
              <Wordmark size="sm" />
              <span className="rounded-full border border-hairline-strong px-2 py-0.5 text-[0.625rem] font-semibold text-fg-soft">Recruiters</span>
            </Link>
            {show && creditPill}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[76rem] flex-1 page-x pt-7 pb-32 md:pt-10 lg:px-10 lg:pt-10 lg:pb-20">
          {!ready ? (
            <div className="grid gap-4" aria-busy="true" aria-label="Loading">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="mt-6 h-48 rounded-2xl" />
            </div>
          ) : verification === "verified" ? (
            <NowContext value={now}>{children}</NowContext>
          ) : verification === "pending" ? (
            <Pending />
          ) : verification === "declined" ? (
            <Declined />
          ) : (
            <Gate />
          )}
        </main>
      </div>

      {show && (
        <nav
          aria-label="Recruiter"
          className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-hairline-strong bg-elevated/85 pb-[env(safe-area-inset-bottom)] shadow-float backdrop-blur-xl lg:hidden"
        >
          <ul className="grid grid-cols-4">
            {navItems
              .filter((n) => !("desktopOnly" in n))
              .map((n) => {
                const Icon = n.icon
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active(n.href) ? "page" : undefined}
                      className={cn(
                        "flex flex-col items-center gap-1 py-2.5 text-[0.6875rem] font-medium outline-none focus-visible:bg-white/5",
                        active(n.href) ? "text-fg" : "text-fg-muted"
                      )}
                    >
                      <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active(n.href) && "bg-lime text-on-lime")}>
                        <Icon aria-hidden className="size-[18px]" />
                      </span>
                      {"short" in n ? n.short : n.label}
                    </Link>
                  </li>
                )
              })}
          </ul>
        </nav>
      )}

      {ready && <RecruiterPreview />}
    </div>
  )
}

function Gate() {
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-lime/10">
        <ShieldCheckIcon aria-hidden className="size-6 text-lime" />
      </span>
      <h1 className="mt-5 font-display text-h1">Early access for verified recruiters.</h1>
      <p className="mt-3 leading-relaxed text-fg-soft">
        Sign up with your company email. Once we’ve verified your company, search is free.
      </p>
      <Button asChild size="lg" className="mt-7">
        <Link href="/hire/sign-up">
          Request early access <ArrowRightIcon />
        </Link>
      </Button>
    </div>
  )
}

function Declined() {
  const { company, decisionNote } = useRecruiterStore()
  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="font-display text-h1">We couldn’t verify {company?.name ?? "your company"}.</h1>
      <p className="mt-3 leading-relaxed text-fg-soft">
        {decisionNote ?? "We weren’t able to confirm the company from the details given."}
      </p>
      <p className="mt-6 text-sm text-fg-muted">
        If something has changed, reply to our email or write to us and we’ll take another look.
      </p>
    </div>
  )
}

function Pending() {
  const { company, account, submittedAt } = useRecruiterStore()
  return (
    <div className="mx-auto max-w-xl py-6">
      <p className="inline-flex items-center gap-2 rounded-full border border-warn/30 bg-warn/10 px-3 py-1 text-sm text-warn">
        <ClockIcon aria-hidden className="size-4" /> You’re on the early-access list
      </p>
      <h1 className="mt-5 font-display text-h1">Thanks. We’re verifying {company?.name}.</h1>
      <p className="mt-3 leading-relaxed text-fg-soft">
        A person checks every company before it can search, usually within 24 hours. We’ll email {account?.email} the
        moment you’re in.
      </p>
      <ol className="panel mt-8 grid gap-5 rounded-2xl p-6">
        {[
          ["Work email confirmed", account?.email, true],
          ["Company details received", `${company?.name} · ${company?.domain}`, true],
          ["Company verification", "Checking the domain, registration and a public presence", false],
        ].map(([title, note, done]) => (
          <li key={title as string} className="flex gap-3">
            <span
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs",
                done ? "border-lime bg-lime text-on-lime" : "border-warn/60 text-warn"
              )}
            >
              {done ? "✓" : "…"}
            </span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-fg-muted">{note}</span>
            </span>
          </li>
        ))}
      </ol>
      {submittedAt && (
        <p className="mt-4 text-sm text-fg-muted">
          Submitted {new Date(submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}.
        </p>
      )}
    </div>
  )
}
