"use client"

import Link from "next/link"
import { ArrowRightIcon, CheckIcon, PlusIcon } from "lucide-react"
import { ProfileCard } from "@/components/brand/profile-card"
import { useJoinStore } from "@/lib/store/join"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/format"
import { toRecruiterCard } from "@/lib/matching"
import { completeness, decisionHref, REVIEW_TARGET_HOURS, reviewClock } from "@/lib/review"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useNow } from "@/lib/use-now"
import { ReviewIntro } from "./review-frame"
import { StatusTimeline } from "./status-timeline"

export function ReviewStatus() {
  const profile = useOnboardingStore()
  const accountName = useJoinStore((st) => st.account?.name) ?? ""
  const { submittedAt } = profile
  const { verification, decision } = useReviewStore()
  const now = useNow(60_000)

  if (!submittedAt) {
    return (
      <ReviewIntro eyebrow="Review" title="Finish your profile first.">
        <p>Your review starts when you submit your profile. Your progress is saved.</p>
        <Button asChild className="mt-4 w-fit">
          <Link href="/onboarding">
            Back to your profile <ArrowRightIcon />
          </Link>
        </Button>
      </ReviewIntro>
    )
  }

  if (!verification) {
    return (
      <ReviewIntro eyebrow="Almost there" title="One step before we review your application.">
        <p>Confirm where you work with a quick email code, and a person will start reviewing your profile.</p>
        <Button asChild className="mt-4 w-fit">
          <Link href="/verify">
            Verify your email <ArrowRightIcon />
          </Link>
        </Button>
      </ReviewIntro>
    )
  }

  const clock = now ? reviewClock(submittedAt, now) : null
  const { score, items } = completeness(profile, verification)
  const card = toRecruiterCard({ id: "me", name: accountName, profile, verification })

  return (
    <div className="grid gap-14">
      {decision && (
        <Link
          href={decisionHref[decision]}
          className="flex items-center justify-between gap-4 rounded-card bg-lime px-5 py-4 text-on-lime outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <span>
            <span className="block font-display text-lg">Your decision is ready.</span>
            <span className="text-sm text-on-lime/70">We’ve also sent it to your email.</span>
          </span>
          <ArrowRightIcon aria-hidden className="size-5 shrink-0" />
        </Link>
      )}

      <ReviewIntro eyebrow="In review" title="Your application is in review.">
        <p>
          Not an algorithm. We read every profile, check your work and decide within {REVIEW_TARGET_HOURS} hours.
          We’ll email you the moment we do.
        </p>
      </ReviewIntro>

      <section aria-labelledby="clock" className="rounded-card border border-line bg-paper p-6">
        {clock ? (
          clock.overdue ? (
            <>
              <h2 id="clock" className="font-display text-h3">Taking a little longer than usual.</h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
                Sorry for the wait. You’ll hear from us within a day.
              </p>
            </>
          ) : (
            <>
              <h2 id="clock" className="flex items-baseline gap-2">
                <span className="font-display text-h1 tabular-nums">{clock.hoursLeft}</span>
                <span className="text-ink-soft">
                  {clock.hoursLeft === 1 ? "hour" : "hours"} left of our {REVIEW_TARGET_HOURS}-hour target
                </span>
              </h2>
              <Progress value={clock.progress * 100} className="mt-4" aria-label="Review time used" />
              <p className="mt-3 text-sm text-ink-muted">Submitted {formatDate(submittedAt)}</p>
            </>
          )
        ) : (
          <Skeleton className="h-16 w-full bg-bone" />
        )}
      </section>

      <section aria-labelledby="progress-heading" className="grid gap-6">
        <h2 id="progress-heading" className="font-display text-h3">Where things stand</h2>
        <StatusTimeline
          steps={[
            { label: "Profile submitted", detail: formatDate(submittedAt), state: "done" },
            {
              label: "Email verified",
              detail: `${verification.kind === "work" ? "Work" : "College"} email at ${verification.domain}`,
              state: "done",
            },
            { label: "In review", detail: "A member of our team is reading your profile", state: decision ? "done" : "current" },
            { label: "Decision", detail: "Accepted, waitlist or not now, always with a reason", state: decision ? "current" : "upcoming" },
          ]}
        />
      </section>

      <section aria-labelledby="complete-heading" className="grid gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="complete-heading" className="font-display text-h3">Profile strength</h2>
          <p className="font-display text-h2 tabular-nums">{score}%</p>
        </div>
        <Progress value={score} aria-label="Profile strength" />
        <p className="text-sm leading-relaxed text-ink-muted">
          Stronger profiles are easier to say yes to. You can still edit while we review.
        </p>
        <ul className="grid gap-1">
          {items.map((i) => (
            <li key={i.label} className="flex items-center justify-between gap-4 border-b border-line py-2.5 last:border-0">
              <span className={i.done ? "flex items-center gap-2.5 text-ink-soft" : "flex items-center gap-2.5 text-ink"}>
                {i.done ? (
                  <CheckIcon aria-hidden className="size-4 text-sage" />
                ) : (
                  <span aria-hidden className="size-4 rounded-full border border-ink/25" />
                )}
                {i.label}
                <span className="sr-only">{i.done ? " (done)" : " (missing)"}</span>
              </span>
              {!i.done && i.href && (
                <Button asChild size="sm" variant="outline">
                  <Link href={i.href}>
                    <PlusIcon /> Add
                  </Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="card-heading" className="grid gap-5">
        <div>
          <h2 id="card-heading" className="font-display text-h3">How recruiters will see you</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Once you’re accepted. Your email, phone number and CV stay locked until a verified recruiter unlocks you.
          </p>
        </div>
        <ProfileCard card={card} />
      </section>

      <section aria-labelledby="next-heading" className="grid gap-4">
        <h2 id="next-heading" className="font-display text-h3">What happens next</h2>
        <ol className="grid gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
          <li>
            <span className="font-medium text-ink">Accepted:</span> you get your membership card, and your profile card
            joins the pool.
          </li>
          <li>
            <span className="font-medium text-ink">Waitlist:</span> a strong profile, held until recruiter demand
            catches up. We’ll tell you what would help.
          </li>
          <li>
            <span className="font-medium text-ink">Not now:</span> an honest reason, and when you can apply again.
          </li>
        </ol>
        <Button asChild variant="outline" className="mt-2 w-fit">
          <Link href="/onboarding/work">Edit your profile</Link>
        </Button>
      </section>
    </div>
  )
}
