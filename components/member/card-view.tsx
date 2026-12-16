"use client"

import Link from "next/link"
import { CheckIcon, MinusIcon } from "lucide-react"
import { ProfileCard } from "@/components/brand/profile-card"
import { useJoinStore } from "@/lib/store/join"
import { Switch } from "@/components/ui/switch"
import { formatNotice, formatPayRange } from "@/lib/format"
import { mismatchLabels, toRecruiterCard } from "@/lib/matching"
import { searchReach, type SearchResult } from "@/lib/member"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useAccountStore } from "@/lib/store/account"
import { MemberHeading, useMemberNow } from "./member-frame"

export function CardView() {
  const now = useMemberNow()
  const profile = useOnboardingStore()
  const update = useOnboardingStore((s) => s.update)
  const verification = useReviewStore((s) => s.verification)
  const name = useJoinStore((s) => s.account?.name) ?? ""
  // Recruiter search isn't open to real members yet, so these are examples
  const real = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  const card = toRecruiterCard({ id: "me", name, profile, verification: verification ?? undefined })
  const results = searchReach(
    { profile, searchable: profile.searchable, preferencesUpdatedAt: profile.preferencesUpdatedAt ?? now.toISOString() },
    now
  )
  const appear = results.filter((r) => r.match)
  const miss = results.filter((r) => !r.match)

  return (
    <div className="grid gap-12">
      <MemberHeading eyebrow="Your card" title="How recruiters see you.">
        <p>
          This is exactly what a recruiter sees in search. Your email, phone number and CV stay locked until a
          verified recruiter unlocks you, and you see every unlock.
        </p>
      </MemberHeading>

      <div className="grid gap-4">
        <ProfileCard card={card} />
        <label className="flex items-start justify-between gap-4 rounded-card border border-line bg-paper px-5 py-4">
          <span>
            <span className="block text-[0.9375rem] font-medium">Show my pay band before unlock</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">
              Recruiters always filter by your minimum. Your current pay is never shown.
            </span>
          </span>
          <Switch
            checked={profile.privacy.showPayBand}
            onCheckedChange={(showPayBand) => update("privacy", { showPayBand })}
            aria-label="Show my pay band before unlock"
            className="mt-0.5"
          />
        </label>
      </div>

      <section aria-labelledby="appear-heading" className="grid gap-4">
        <div>
          <h2 id="appear-heading" className="font-display text-h3">
            Searches you’d appear in <span className="text-ink-muted tabular-nums">· {appear.length}</span>
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            {real
              ? "Example searches, to show how matching works. Recruiter search opens soon. "
              : "Live searches by verified recruiters this month. "}
            Both sides have to fit: you fit their search, and they fit what you asked for.
          </p>
        </div>
        {appear.length ? (
          <ul className="grid gap-3">
            {appear.map((r) => (
              <SearchRow key={r.search.id} r={r} />
            ))}
          </ul>
        ) : (
          <p className="rounded-card border border-dashed border-line px-5 py-6 text-[0.9375rem] leading-relaxed text-ink-muted">
            {profile.searchable
              ? "None right now. Widening your cities or kinds of company would put you in more searches."
              : "None, because your search is paused. Resume from your home page to appear again."}
          </p>
        )}
      </section>

      {miss.length > 0 && (
        <section aria-labelledby="miss-heading" className="grid gap-4">
          <div>
            <h2 id="miss-heading" className="font-display text-h3">
              Searches you wouldn’t appear in <span className="text-ink-muted tabular-nums">· {miss.length}</span>
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              And why. Usually that’s your preferences working as intended.{" "}
              <Link href="/profile" className="text-ink underline underline-offset-4">
                Change them
              </Link>
              .
            </p>
          </div>
          <ul className="grid gap-3">
            {miss.map((r) => (
              <SearchRow key={r.search.id} r={r} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function SearchRow({ r }: { r: SearchResult }) {
  const s = r.search
  return (
    <li className="rounded-card border border-line bg-paper p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={
            r.match
              ? "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sage text-ivory"
              : "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-bone text-ink-muted"
          }
        >
          {r.match ? <CheckIcon className="size-3.5" strokeWidth={2.5} /> : <MinusIcon className="size-3.5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-ink">{s.label}</p>
          <p className="mt-0.5 text-sm text-ink-muted">
            {r.company.name} · {r.company.sector} · {r.company.stageLabel}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            Budget {formatPayRange(s.budget.min, s.budget.max)} · {s.cities.join(", ")} · notice up to{" "}
            {formatNotice(s.maxNoticeDays)}
          </p>
          {!r.match && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Why not">
              {r.reasons.map((reason) => (
                <li key={reason} className="rounded-full bg-bone px-2.5 py-1 text-xs text-ink-soft">
                  {mismatchLabels[reason]}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  )
}
