"use client"

import Link from "next/link"
import { ArrowRightIcon, ChevronRightIcon, PlayIcon } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatAgo, formatMemberNo } from "@/lib/format"
import { cvReport, WINDOW_DAYS } from "@/lib/member"
import { preferenceFreshness } from "@/lib/matching"
import { completeness } from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { cn } from "@/lib/utils"
import { MemberHeading } from "./member-frame"
import { PreferencesCheck } from "./preferences-check"
import { useActivity } from "./use-activity"

function greeting(now: Date) {
  const h = now.getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

export function HomeView() {
  const { now, unlocks, stats } = useActivity()
  const profile = useOnboardingStore()
  const { searchable, preferencesUpdatedAt, setSearchable, confirmPreferences } = profile
  const { verification, memberNo } = useReviewStore()
  const first = useJoinStore((s) => s.account?.name)?.trim().split(/\s+/)[0]

  const freshness = preferenceFreshness(preferencesUpdatedAt, now)
  const cv = cvReport(profile)
  const strength = completeness(profile, verification).score
  const hidden = !searchable || freshness.state === "stale"

  return (
    <div className="grid gap-10">
      <div className="grid gap-4">
        <MemberHeading title={first ? `${greeting(now)}, ${first}.` : `${greeting(now)}.`} />
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">Member {formatMemberNo(memberNo ?? 128)}</Badge>
          {hidden ? (
            <Badge variant="caution">{searchable ? "Hidden · confirm preferences" : "Paused · hidden from search"}</Badge>
          ) : (
            <Badge variant="positive">Visible in search</Badge>
          )}
          {verification && <Badge variant="secondary">Verified · {verification.domain}</Badge>}
        </div>
      </div>

      {!searchable ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-ink p-6 text-ivory" aria-labelledby="paused-heading">
          <div>
            <h2 id="paused-heading" className="font-display text-h3">Your search is paused.</h2>
            <p className="mt-1 text-sm text-ivory/70">Recruiters can’t find you. Your profile and unlocks are kept.</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setSearchable(true)
              confirmPreferences()
              toast("Welcome back. You’re visible in search again.")
            }}
          >
            <PlayIcon /> Resume
          </Button>
        </section>
      ) : (
        freshness.state !== "fresh" && <PreferencesCheck freshness={freshness} />
      )}

      <section aria-labelledby="month-heading" className="grid gap-4">
        <h2 id="month-heading" className="text-sm text-ink-muted">Last {WINDOW_DAYS} days</h2>
        <div className="grid grid-cols-2 gap-3">
          <Stat
            href="/unlocks"
            label="Profile views"
            value={stats.views}
            note={stats.views ? `from ${stats.viewCompanies} ${stats.viewCompanies === 1 ? "company" : "companies"}` : "None yet"}
          />
          <Stat
            href="/unlocks"
            label="Unlocks"
            value={stats.unlocks}
            note={stats.unlocks ? "Every one named" : "None yet"}
            accent
          />
          <Stat
            href="/profile#preferences"
            label="Preferences"
            value={freshness.days === 0 ? "Today" : `${freshness.days}d`}
            note={
              freshness.state === "fresh"
                ? `confirmed · next check in ${30 - freshness.days}d`
                : freshness.state === "due"
                  ? "due for a check"
                  : "out of date"
            }
            tone={freshness.state === "fresh" ? undefined : "caution"}
          />
          <Stat href="/cv-report" label="CV score" value={`${cv.score}`} suffix="/100" note="See the report" />
        </div>
      </section>

      <section aria-labelledby="latest-heading" className="grid gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="latest-heading" className="font-display text-h3">Latest unlocks</h2>
          {unlocks.length > 0 && (
            <Link href="/unlocks" className="text-sm text-ink-soft underline-offset-4 hover:underline">
              See all
            </Link>
          )}
        </div>
        {unlocks.length ? (
          <ul className="grid divide-y divide-line rounded-card border border-line bg-paper">
            {unlocks.slice(0, 3).map((u) => (
              <li key={u.id}>
                <Link
                  href="/unlocks"
                  className="flex items-center justify-between gap-4 px-5 py-4 outline-none hover:bg-bone/40 focus-visible:bg-bone/60"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-ink">{u.company.name}</span>
                    <span className="block truncate text-sm text-ink-muted">
                      {u.recruiter?.name} · {formatAgo(u.at, now)}
                    </span>
                  </span>
                  <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-card border border-dashed border-line px-5 py-6 text-[0.9375rem] leading-relaxed text-ink-muted">
            No unlocks yet. When a verified recruiter unlocks you, you’ll see the company, the person and the date here.
          </p>
        )}
      </section>

      <section aria-labelledby="next-heading" className="grid gap-3">
        <h2 id="next-heading" className="font-display text-h3">Make your profile easier to say yes to</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/card"
            className="group rounded-card border border-line bg-paper p-5 outline-none hover:border-ink/30 focus-visible:ring-3 focus-visible:ring-ring/20"
          >
            <span className="block font-medium text-ink">How recruiters see you</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
              Your anonymous card, and the searches you appear in.
            </span>
            <ArrowRightIcon aria-hidden className="mt-3 size-4 text-ink-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/profile"
            className="group rounded-card border border-line bg-paper p-5 outline-none hover:border-ink/30 focus-visible:ring-3 focus-visible:ring-ring/20"
          >
            <span className="block font-medium text-ink">Profile strength · {strength}%</span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
              {strength === 100 ? "Complete. Keep it current." : "A few gaps left to fill."}
            </span>
            <ArrowRightIcon aria-hidden className="mt-3 size-4 text-ink-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

function Stat({
  href,
  label,
  value,
  suffix,
  note,
  accent,
  tone,
}: {
  href: string
  label: string
  value: number | string
  suffix?: string
  note: string
  accent?: boolean
  tone?: "caution"
}) {
  return (
    <Link
      href={href}
      className="rounded-card border border-line bg-paper p-5 outline-none hover:border-ink/30 focus-visible:ring-3 focus-visible:ring-ring/20"
    >
      <span className="block text-sm text-ink-muted">{label}</span>
      <span className={cn("mt-2 block font-display text-h1 tabular-nums", accent && "text-oxblood", tone === "caution" && "text-ochre")}>
        {value}
        {suffix && <span className="text-lg text-ink-muted">{suffix}</span>}
      </span>
      <span className="mt-1 block text-xs leading-snug text-ink-muted">{note}</span>
    </Link>
  )
}
