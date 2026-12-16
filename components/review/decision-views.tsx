"use client"

import Link from "next/link"
import { ArrowRightIcon, CheckIcon } from "lucide-react"
import { MembershipCard } from "@/components/brand/membership-card"
import { FadeIn } from "@/components/motion/fade-in"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import {
  acceptedReason,
  addDays,
  addMonths,
  notNowReason,
  REAPPLY_MONTHS,
  waitlistReason,
  WAITLIST_WEEKS,
  type Decision,
} from "@/lib/review"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { ReviewIntro } from "./review-frame"

/** Shown when someone opens a decision page that isn't theirs (yet). */
function NoDecision() {
  return (
    <ReviewIntro eyebrow="Decision" title="No decision yet.">
      <p>We’ll email you as soon as a person has reviewed your profile.</p>
      <Button asChild className="mt-4 w-fit">
        <Link href="/review">
          See your review status <ArrowRightIcon />
        </Link>
      </Button>
    </ReviewIntro>
  )
}

function useDecision(expected: Decision) {
  const { decision, decidedAt, memberNo, verification, decisionNote } = useReviewStore()
  const profile = useOnboardingStore()
  const name = useJoinStore((s) => s.account?.name)?.trim()
  return {
    matches: decision === expected && !!decidedAt,
    decidedAt: decidedAt ?? new Date(0).toISOString(),
    memberNo,
    verification,
    /** The reviewer's own words, when a person made the decision */
    note: decisionNote?.trim() || null,
    profile,
    name,
    firstName: name?.split(/\s+/)[0],
  }
}

/* Accepted ------------------------------------------------------------ */

export function AcceptedView() {
  const d = useDecision("accepted")
  if (!d.matches) return <NoDecision />
  const reason = acceptedReason(d.profile, d.verification)

  return (
    <div className="grid gap-14">
      <div className="relative flex justify-center overflow-hidden rounded-member border border-hairline bg-surface bg-grid px-4 py-12 sm:px-6 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 size-[28rem] -translate-1/2 rounded-full bg-lime/15 blur-[90px]" />
        <MembershipCard
          name={d.name || "InvOnly member"}
          memberNo={d.memberNo ?? 128}
          since={d.decidedAt}
          city={d.profile.preferences.cities[0] ?? "Bengaluru"}
        />
      </div>

      <FadeIn delay={1.6} className="grid gap-12">
        <ReviewIntro eyebrow="Accepted" title={d.firstName ? `Welcome in, ${d.firstName}.` : "Welcome in."}>
          <p>{d.note ?? reason.lead}</p>
        </ReviewIntro>

        {reason.points.length > 0 && (
          <section aria-labelledby="why-heading" className="grid gap-4">
            <h2 id="why-heading" className="font-display text-h3">Why we said yes</h2>
            <ul className="grid gap-3">
              {reason.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                  <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-sage" />
                  {p}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="now-heading" className="grid gap-4">
          <h2 id="now-heading" className="font-display text-h3">What happens now</h2>
          <ol className="grid gap-4">
            {[
              ["Your card joins the pool", "Verified recruiters find it only in searches that match your roles, cities, pay and notice."],
              ["You see every unlock", "The company, the recruiter and the date, the moment it happens. Block or report anyone."],
              ["Keep it fresh", "Every 30 days we’ll ask you to confirm you’re still looking. One tap."],
            ].map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[2rem_1fr] gap-x-2">
                <span className="font-display text-lg text-oxblood tabular-nums">0{i + 1}</span>
                <span>
                  <span className="block font-medium text-ink">{title}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-relaxed text-ink-soft">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <Button asChild size="lg" variant="accent" className="w-full sm:w-fit">
          <Link href="/home">
            Enter the member area <ArrowRightIcon />
          </Link>
        </Button>
      </FadeIn>
    </div>
  )
}

/* Waitlist ------------------------------------------------------------ */

export function WaitlistView() {
  const d = useDecision("waitlist")
  if (!d.matches) return <NoDecision />
  const reason = waitlistReason(d.profile)
  const lookAgain = addDays(d.decidedAt, WAITLIST_WEEKS * 7)

  return (
    <div className="grid gap-12">
      <ReviewIntro eyebrow="Waitlist" tone="muted" title={d.firstName ? `Not yet, ${d.firstName}, but close.` : "Not yet, but close."}>
        <p>{d.note ?? reason.lead}</p>
      </ReviewIntro>

      <section className="rounded-card border border-line bg-paper p-6" aria-labelledby="when-heading">
        <h2 id="when-heading" className="text-sm text-ink-muted">We’ll look again by</h2>
        <p className="mt-1 font-display text-h2">{formatDate(lookAgain)}</p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
          You don’t need to do anything. Your place is kept, and recruiters can’t see you while you wait.
        </p>
      </section>

      <section aria-labelledby="help-heading" className="grid gap-4">
        <h2 id="help-heading" className="font-display text-h3">What would help</h2>
        <ul className="grid gap-3">
          {reason.changes.map((c) => (
            <li key={c.label} className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-0">
              <span>
                <span className="block font-medium text-ink">{c.label}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{c.detail}</span>
              </span>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <Link href={c.href}>Update</Link>
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <Button asChild variant="outline" className="w-fit">
        <Link href="/">Back to InvOnly</Link>
      </Button>
    </div>
  )
}

/* Not now ------------------------------------------------------------- */

export function NotNowView() {
  const d = useDecision("not_now")
  if (!d.matches) return <NoDecision />
  const reason = notNowReason(d.profile)
  const reapply = addMonths(d.decidedAt, REAPPLY_MONTHS)

  return (
    <div className="grid gap-12">
      <ReviewIntro eyebrow="Not now" tone="muted" title="Not this time. Here’s why.">
        <p>{d.firstName ? `Thank you, ${d.firstName}. ` : "Thank you. "}{d.note ?? reason.lead}</p>
      </ReviewIntro>

      <section aria-labelledby="help-heading" className="grid gap-4">
        <h2 id="help-heading" className="font-display text-h3">What would help next time</h2>
        <ul className="grid gap-3">
          {reason.helps.map((h) => (
            <li key={h} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
              <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink-muted" />
              {h}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-line bg-paper p-6" aria-labelledby="reapply-heading">
        <h2 id="reapply-heading" className="text-sm text-ink-muted">You can apply again from</h2>
        <p className="mt-1 font-display text-h2">{formatDate(reapply)}</p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
          We’ll send one reminder then. Your profile isn’t shown to anyone, and you can ask us to delete it at any time.
        </p>
      </section>

      <Button asChild variant="outline" className="w-fit">
        <Link href="/">Back to InvOnly</Link>
      </Button>
    </div>
  )
}
