"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { checkEligibility, eligibilityQuestions } from "@/lib/eligibility"
import { EASE } from "@/lib/motion"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import type { EligibilityAnswers } from "@/types"

const TOTAL = eligibilityQuestions.length
const RESULT_STEP = TOTAL

export function EligibilityFlow() {
  const router = useRouter()
  const hydrated = useJoinHydrated()
  const { path, invite, answers, step, setAnswer, setStep, resetAnswers, applyWithoutInvite } =
    useJoinStore()
  // Direction of travel, for the slide animation
  const [dir, setDir] = React.useState(1)

  // Arriving from "Request an invite" on the landing page
  React.useEffect(() => {
    if (hydrated && path === null) applyWithoutInvite()
  }, [hydrated, path, applyWithoutInvite])

  if (!hydrated) {
    return (
      <div className="grid gap-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-3 w-32 bg-bone" />
        <Skeleton className="h-10 w-4/5 bg-bone" />
        <Skeleton className="mt-6 h-16 w-full bg-bone" />
        <Skeleton className="h-16 w-full bg-bone" />
      </div>
    )
  }

  const reasons = checkEligibility(answers)
  const current = step < TOTAL ? eligibilityQuestions[step] : null
  const value = current ? answers[current.key] : undefined

  function go(next: number) {
    setDir(next > step ? 1 : -1)
    setStep(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function onContinue() {
    if (step < TOTAL - 1) return go(step + 1)
    // Last question answered
    if (checkEligibility(useJoinStore.getState().answers).length === 0) {
      router.push("/join/sign-up")
    } else {
      go(RESULT_STEP)
    }
  }

  function onBack() {
    if (step === 0) router.push(path === "invite" ? "/join" : "/")
    else go(step - 1)
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Progress */}
      {current && (
        <div className="mb-10 grid gap-3">
          <div className="flex items-center justify-between">
            <Button variant="link" className="text-sm text-ink-muted no-underline" onClick={onBack}>
              <ArrowLeftIcon /> Back
            </Button>
            <p className="text-sm text-ink-muted tabular-nums" aria-live="polite">
              Question {step + 1} of {TOTAL}
            </p>
          </div>
          <Progress value={((step + 1) / TOTAL) * 100} aria-label="Progress" />
        </div>
      )}

      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.div
          key={current ? current.key : "result"}
          custom={dir}
          initial={{ opacity: 0, x: dir * 16 }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE } }}
          exit={{ opacity: 0, x: dir * -16, transition: { duration: 0.2, ease: EASE } }}
          className="flex flex-1 flex-col"
        >
          {current ? (
            <section aria-labelledby={`q-${current.key}`}>
              {invite && step === 0 && (
                <Badge variant="secondary" className="mb-5">
                  Invited by {invite.inviter.name}
                </Badge>
              )}
              <h1 id={`q-${current.key}`} className="font-display text-h1">
                {current.title}
              </h1>
              <p className="mt-3 text-ink-muted">{current.help}</p>

              <ChoiceCards
                type="single"
                aria-label={current.title}
                className="mt-8"
                value={value}
                onValueChange={(v) =>
                  setAnswer(current.key, v as EligibilityAnswers[typeof current.key])
                }
                options={current.options}
              />

              <Button size="lg" className="mt-8 w-full sm:w-fit" disabled={!value} onClick={onContinue}>
                {step < TOTAL - 1 ? "Continue" : "See if you’re eligible"} <ArrowRightIcon />
              </Button>
            </section>
          ) : (
            <NotYet
              reasons={reasons}
              onChangeAnswers={() => {
                resetAnswers()
                setDir(-1)
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function NotYet({
  reasons,
  onChangeAnswers,
}: {
  reasons: ReturnType<typeof checkEligibility>
  onChangeAnswers: () => void
}) {
  const [email, setEmail] = React.useState("")
  const [saved, setSaved] = React.useState(false)
  const emailId = React.useId()
  const router = useRouter()

  // If answers changed so they now qualify, nothing to show here
  if (reasons.length === 0) {
    return (
      <section>
        <h1 className="font-display text-h1">You’re eligible.</h1>
        <Button size="lg" className="mt-8" onClick={() => router.push("/join/sign-up")}>
          Create your account <ArrowRightIcon />
        </Button>
      </section>
    )
  }

  return (
    <section>
      <Eyebrow rule>Not just yet</Eyebrow>
      <h1 className="mt-6 font-display text-h1">
        Thank you. We’re not quite the right fit <em className="italic">yet</em>.
      </h1>
      <p className="mt-4 text-lede text-ink-soft">
        We keep InvOnly small so every member gets real attention. Here’s why, honestly.
      </p>

      <ul className="mt-10 grid gap-6">
        {reasons.map((r) => (
          <li key={r.title} className="border-l-2 border-oxblood/40 pl-5">
            <h2 className="font-display text-h3">{r.title}</h2>
            <p className="mt-1.5 leading-relaxed text-ink-soft">{r.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 rounded-card border border-line bg-paper p-6">
        {saved ? (
          <p className="leading-relaxed text-ink-soft" role="status">
            Thank you. We’ll write to <span className="font-medium text-ink">{email}</span> once,
            when that changes. Nothing else.
          </p>
        ) : (
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (!/^\S+@\S+\.\S+$/.test(email)) {
                toast("Please enter a valid email address.")
                return
              }
              setSaved(true)
            }}
          >
            <Label htmlFor={emailId}>Hear from us when that changes</Label>
            <p className="-mt-1 text-sm text-ink-muted">One email, only when we open up. No newsletters.</p>
            <div className="mt-1 flex flex-col gap-3 sm:flex-row">
              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" variant="outline" className="h-12 shrink-0">
                Notify me
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Button variant="link" onClick={onChangeAnswers}>
          Change my answers
        </Button>
        <Button variant="link" onClick={() => router.push("/")}>
          Back to home
        </Button>
      </div>
    </section>
  )
}
