"use client"

import Link from "next/link"
import { ArrowUpRightIcon, BriefcaseBusinessIcon, CheckCircle2Icon, ChevronRightIcon, GiftIcon, SearchIcon, UnlockIcon } from "lucide-react"
import { toast } from "sonner"
import { ProfileCard } from "@/components/brand/profile-card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { formatAgo } from "@/lib/format"
import { cvReport, searchReach, WINDOW_DAYS } from "@/lib/member"
import { preferenceFreshness, toRecruiterCard } from "@/lib/matching"
import { completeness } from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useAccountStore } from "@/lib/store/account"
import { cn } from "@/lib/utils"
import { Bars, CompanyLogo, CountUp, Ring, Tile } from "./dash-parts"
import { PreferencesCheck } from "./preferences-check"
import { useActivity } from "./use-activity"

const DAY = 86_400_000

function greeting(now: Date) {
  const h = now.getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

export function HomeView() {
  const { now, unlocks, views, stats } = useActivity()
  const profile = useOnboardingStore()
  const { searchable, preferencesUpdatedAt, setSearchable, confirmPreferences } = profile
  const { verification } = useReviewStore()
  const name = useJoinStore((s) => s.account?.name)?.trim() || "Member"
  const first = name.split(/\s+/)[0]

  const real = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  const freshness = preferenceFreshness(preferencesUpdatedAt, now)
  const cv = cvReport(profile)
  const strength = completeness(profile, verification).score
  const visible = searchable && freshness.state !== "stale"
  const reach = searchReach(
    { profile, searchable, preferencesUpdatedAt: preferencesUpdatedAt ?? now.toISOString() },
    now
  ).filter((r) => r.match).length
  const card = toRecruiterCard({ id: "me", name, profile, verification: verification ?? undefined })

  // Views per day, oldest first
  const series = Array.from({ length: WINDOW_DAYS }, (_, i) => {
    const end = now.getTime() - (WINDOW_DAYS - 1 - i) * DAY
    return views.filter((v) => {
      const t = new Date(v.at).getTime()
      return t <= end && t > end - DAY
    }).length
  })

  function toggleVisible(on: boolean) {
    setSearchable(on)
    if (on) {
      confirmPreferences()
      toast("You’re visible to recruiters again.")
    } else {
      toast("Paused. Recruiters can’t find you until you turn this back on.")
    }
  }

  return (
    <div className="grid gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm text-fg-muted">{greeting(now)}</p>
          <h1 className="mt-1 font-display text-h1">Welcome back, {first}.</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {verification && (
              <Badge variant="secondary">
                <CheckCircle2Icon className="text-lime" /> Verified at {verification.domain}
              </Badge>
            )}
            {!visible && <Badge variant="caution">{searchable ? "Hidden · confirm preferences" : "Paused · hidden from search"}</Badge>}
          </div>
        </div>
        <label className="flex w-full items-center gap-3 rounded-2xl border border-hairline bg-surface px-4 py-3 sm:w-auto">
          <span className="relative flex size-2.5">
            {visible && <span className="absolute inline-flex size-full animate-ping rounded-full bg-positive opacity-60" />}
            <span className={cn("relative inline-flex size-2.5 rounded-full", visible ? "bg-positive" : "bg-warn")} />
          </span>
          <span className="text-sm">
            <span className="block font-semibold">{visible ? "Visible to recruiters" : "Hidden from search"}</span>
            <span className="block text-xs text-fg-muted">{!visible ? "Turn on to be found" : real ? "Verified recruiters can find you" : `In ${reach} live ${reach === 1 ? "search" : "searches"}`}</span>
          </span>
          <Switch checked={searchable} onCheckedChange={toggleVisible} aria-label="Visible to recruiters" className="ml-auto sm:ml-2" />
        </label>
      </div>

      {searchable && freshness.state !== "fresh" && <PreferencesCheck freshness={freshness} />}

      <Link
        href="/matches"
        className="panel group flex items-center gap-4 rounded-2xl border-lime/25 bg-lime/[0.03] p-5 outline-none transition-colors hover:border-lime/50 focus-visible:ring-3 focus-visible:ring-ring/30"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime/10">
          <BriefcaseBusinessIcon aria-hidden className="size-5 text-lime" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Jobs for you</span>
          <span className="block text-sm text-fg-muted">Roles with the pay on the page, matched to your preferences. Apply in one tap.</span>
        </span>
        <ChevronRightIcon aria-hidden className="size-5 text-fg-muted transition-transform group-hover:translate-x-0.5" />
      </Link>

      {/* Bento */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Tile aria-labelledby="views-h" className="lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="views-h" className="text-sm text-fg-muted">Profile views · last {WINDOW_DAYS} days</h2>
              <p className="mt-2 font-display text-[3rem] leading-none tracking-[-0.05em]">
                <CountUp value={stats.views} />
              </p>
              <p className="mt-2 text-sm text-fg-soft">
                {stats.views ? `from ${stats.viewCompanies} ${stats.viewCompanies === 1 ? "company" : "companies"}` : "No views yet"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-fg-muted">Unlocks</p>
              <p className="mt-2 font-display text-[3rem] leading-none tracking-[-0.05em] text-lime">
                <CountUp value={stats.unlocks} />
              </p>
              <p className="mt-2 text-sm text-fg-soft">contact shared</p>
            </div>
          </div>
          <Bars data={series} label={`Daily profile views over the last ${WINDOW_DAYS} days`} className="mt-6" />
          <div aria-hidden className="mt-2 flex justify-between text-[0.6875rem] text-fg-muted">
            <span>{WINDOW_DAYS} days ago</span>
            <span>Today</span>
          </div>
        </Tile>

        <Tile aria-labelledby="card-h" className="row-span-2 flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <h2 id="card-h" className="text-sm text-fg-muted">How recruiters see you</h2>
            <Link href="/card" className="inline-flex items-center gap-1 text-sm font-medium text-lime hover:underline">
              Open <ArrowUpRightIcon className="size-4" />
            </Link>
          </div>
          <ProfileCard card={card} className="mt-4" />
          <p className="mt-4 text-xs leading-relaxed text-fg-muted">
            Your email and phone stay locked until a verified recruiter unlocks you.
          </p>
        </Tile>

        <Tile aria-labelledby="rec-h" className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 id="rec-h" className="font-display text-h3">Recruiters connected</h2>
            {unlocks.length > 0 && (
              <Link href="/unlocks" className="text-sm font-medium text-lime hover:underline">
                View all
              </Link>
            )}
          </div>
          {unlocks.length ? (
            <ul className="mt-4 grid gap-2">
              {unlocks.slice(0, 3).map((u) => (
                <li key={u.id}>
                  <Link
                    href="/unlocks"
                    className="group flex items-center gap-3.5 rounded-xl border border-transparent bg-white/[0.03] p-3 outline-none transition-colors hover:border-hairline-strong hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    <CompanyLogo name={u.company.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-semibold">{u.company.name}</span>
                        <span className="hidden rounded-full bg-lime/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-lime sm:inline">
                          <UnlockIcon aria-hidden className="mr-1 inline size-3" />
                          Unlocked
                        </span>
                      </span>
                      <span className="block truncate text-sm text-fg-muted">
                        {u.recruiter?.name}, {u.recruiter?.title}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-fg-muted">{formatAgo(u.at, now)}</span>
                    <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-hairline-strong p-6 text-center">
              <SearchIcon aria-hidden className="mx-auto size-5 text-fg-muted" />
              <p className="mt-2 text-sm text-fg-soft">No unlocks yet. You’ll see each company, recruiter and date here.</p>
            </div>
          )}
        </Tile>

        <Tile aria-labelledby="strength-h" className="flex items-center gap-5">
          <Ring value={strength} label="Profile strength" />
          <div className="min-w-0">
            <h2 id="strength-h" className="font-display text-h3">Profile strength</h2>
            <p className="mt-1 text-sm text-fg-soft">{strength === 100 ? "Complete. Keep it current." : "A few gaps left to fill."}</p>
            <Link href="/profile" className="mt-2 inline-block text-sm font-medium text-lime hover:underline">
              Edit profile
            </Link>
          </div>
        </Tile>

        <Tile aria-labelledby="cv-h" className="flex items-center gap-5">
          <Ring value={cv.score} label="CV score" tone={cv.score >= 80 ? "lime" : "warn"} />
          <div className="min-w-0">
            <h2 id="cv-h" className="font-display text-h3">CV score</h2>
            <p className="mt-1 text-sm text-fg-soft">{cv.fixes.length ? `${cv.fixes.length} quick fixes to land harder.` : "Reads well."}</p>
            <Link href="/cv-report" className="mt-2 inline-block text-sm font-medium text-lime hover:underline">
              See the report
            </Link>
          </div>
        </Tile>

        <Tile aria-labelledby="pref-h" className="flex flex-col justify-between">
          <div>
            <h2 id="pref-h" className="text-sm text-fg-muted">Preferences</h2>
            <p className={cn("mt-2 font-display text-h2", freshness.state !== "fresh" && "text-warn")}>
              {freshness.days === 0 ? "Confirmed today" : `${freshness.days} days old`}
            </p>
            <p className="mt-1 text-sm text-fg-soft">
              {freshness.state === "fresh" ? `Next check in ${30 - freshness.days} days` : "Due for a quick check"}
            </p>
          </div>
          <Link href="/profile#preferences" className="mt-3 text-sm font-medium text-lime hover:underline">
            Review roles, pay and cities
          </Link>
        </Tile>
      </div>

      <Link
        href="/invite"
        className="panel group flex items-center gap-4 rounded-2xl p-5 outline-none hover:border-lime/40 focus-visible:ring-3 focus-visible:ring-ring/30"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime/10 text-lime">
          <GiftIcon aria-hidden className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Invite friends</span>
          <span className="block text-sm text-fg-muted">You have 3 invites for people you’d vouch for. They skip the queue.</span>
        </span>
        <ChevronRightIcon aria-hidden className="size-4 text-fg-muted transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  )
}
