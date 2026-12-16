"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRightIcon, CheckIcon, MailIcon, ShieldCheckIcon } from "lucide-react"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field } from "@/components/onboarding/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EASE } from "@/lib/motion"
import { checkVerificationEmail, DEMO_OTP, RESEND_SECONDS, suggestDomain } from "@/lib/review"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useNow } from "@/lib/use-now"
import type { Verification } from "@/types/candidate"
import { ReviewIntro } from "./review-frame"
import { syncVerified } from "@/lib/leads/sync"
import { showPreviewControls } from "./preview-controls"
import { adminSkipVerification, confirmWorkEmail, requestWorkEmailCode } from "@/app/_actions/account"
import { useAccountStore } from "@/lib/store/account"

type Kind = Verification["kind"]

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.35, ease: EASE },
}

/** Mask an address for display: "ananya@razorpay.com" -> "a•••@razorpay.com". */
const mask = (email: string) => {
  const [user, domain] = email.trim().toLowerCase().split("@")
  return `${user.charAt(0)}•••@${domain}`
}

export function VerifyFlow() {
  const router = useRouter()
  const submittedAt = useOnboardingStore((s) => s.submittedAt)
  const company = useOnboardingStore((s) => s.employment.company)
  const college = useOnboardingStore((s) => s.education.college)
  const verification = useReviewStore((s) => s.verification)
  const verify = useReviewStore((s) => s.verify)

  const [kind, setKind] = React.useState<Kind>("work")
  const [email, setEmail] = React.useState("")
  const [emailError, setEmailError] = React.useState<string>()
  const [stage, setStage] = React.useState<"email" | "code">("email")
  const [sentAt, setSentAt] = React.useState(0)
  const [code, setCode] = React.useState("")
  const [codeError, setCodeError] = React.useState<string>()
  const [pending, setPending] = React.useState(false)
  // true once the server says real emails are on; the demo code is then refused
  const [live, setLive] = React.useState(false)
  const isAdmin = useAccountStore((s) => s.me?.isAdmin ?? false)

  async function skipAsAdmin() {
    setPending(true)
    const res = await adminSkipVerification().catch(() => null)
    setPending(false)
    if (!res || !res.ok) return toast(res ? res.error : "That didn’t work. Try again.")
    verify({ kind: res.kind, domain: res.domain })
    toast("Marked verified (admin test).")
    router.push("/review")
  }
  const now = useNow(1000)

  if (!submittedAt) {
    return (
      <ReviewIntro eyebrow="Verification" title="Finish your profile first.">
        <p>Verification comes after you submit your profile. Your progress is saved.</p>
        <Button asChild className="mt-4 w-fit">
          <Link href="/onboarding">
            Back to your profile <ArrowRightIcon />
          </Link>
        </Button>
      </ReviewIntro>
    )
  }

  if (verification && stage === "email") {
    return (
      <div className="grid gap-8">
        <ReviewIntro eyebrow="Verification" title="You’re verified.">
          <p>
            Confirmed through your {verification.kind} email at{" "}
            <span className="font-medium text-ink">{verification.domain}</span>. Your card now carries a verified badge.
          </p>
        </ReviewIntro>
        <Button asChild className="w-fit">
          <Link href="/review">
            See your review status <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    )
  }

  const org = kind === "work" ? company : college
  const domain = suggestDomain(org, kind)
  const example = domain ? `name@${domain}` : kind === "work" ? "name@company.com" : "name@college.ac.in"
  const secondsLeft = now ? Math.max(0, RESEND_SECONDS - Math.floor((now.getTime() - sentAt) / 1000)) : RESEND_SECONDS

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault()
    const check = checkVerificationEmail(email, kind)
    if (!check.ok) {
      setEmailError(check.error)
      return
    }
    setEmailError(undefined)
    setPending(true)
    const res = await requestWorkEmailCode(email.trim(), kind).catch(() => null)
    setPending(false)
    if (!res) return setEmailError("We couldn’t reach the server. Check your connection and try again.")
    if (!res.ok) return setEmailError(res.error)
    setLive(res.live)
    setSentAt(Date.now())
    setCode("")
    setCodeError(undefined)
    setStage("code")
  }

  async function checkCode(e?: React.FormEvent) {
    e?.preventDefault()
    if (code.length !== 6) {
      setCodeError("Enter all six digits.")
      return
    }
    setPending(true)
    if (live) {
      const res = await confirmWorkEmail(email.trim(), code).catch(() => null)
      if (!res || !res.ok) {
        setPending(false)
        setCodeError(res ? res.error : "We couldn’t reach the server. Try again.")
        return
      }
      verify({ kind: res.kind, domain: res.domain })
      toast("Verified. A person will review your profile next.")
      router.push("/review")
      return
    }
    await new Promise((r) => setTimeout(r, 600)) // simulated check
    if (code !== DEMO_OTP) {
      setPending(false)
      setCodeError("That code doesn’t match. Check the most recent email and try again.")
      return
    }
    const check = checkVerificationEmail(email, kind)
    if (check.ok) {
      verify({ kind, domain: check.domain })
      syncVerified(email, kind)
    }
    toast("Verified. A person will review your profile next.")
    router.push("/review")
  }

  return (
    <div className="grid gap-10">
      <ReviewIntro eyebrow="Profile submitted · Verification" title="Confirm where you work.">
        <p>
          One email, one code. It proves you are who your profile says, and it’s why recruiters trust the pool.
        </p>
      </ReviewIntro>

      <AnimatePresence mode="wait" initial={false}>
        {stage === "email" ? (
          <motion.form key="email" {...fade} onSubmit={sendCode} noValidate className="grid gap-8">
            <ChoiceCards
              type="single"
              aria-label="How to verify"
              value={kind}
              onValueChange={(v) => {
                if (v) {
                  setKind(v as Kind)
                  setEmailError(undefined)
                }
              }}
              options={[
                {
                  value: "work",
                  label: "Work email",
                  description: "Best. Adds “Work email verified” to your card.",
                },
                {
                  value: "college",
                  label: "College email",
                  description: "If you can’t use your work email. Adds “College verified”.",
                },
              ]}
            />

            <Field
              label={kind === "work" ? "Work email" : "College email"}
              error={emailError}
              hint={`For example, ${example}. We keep only the domain, never the address.`}
            >
              {(p) => (
                <Input
                  {...p}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={example}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </Field>

            <div className="grid gap-4">
              <Button type="submit" size="lg" className="w-full sm:w-fit" disabled={pending}>
                {pending ? "Sending…" : "Send code"} {!pending && <ArrowRightIcon />}
              </Button>
              <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted">
                <ShieldCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                We never contact your employer, and they can’t see that you’re a member.
              </p>
              {isAdmin && (
                <div className="rounded-xl border border-dashed border-hairline-strong p-4 text-sm">
                  <p className="text-fg-muted">Admin only: skip the code to test the review and decision flow.</p>
                  <Button type="button" variant="outline" size="sm" className="mt-3" disabled={pending} onClick={skipAsAdmin}>
                    Skip verification (admin test)
                  </Button>
                </div>
              )}
            </div>
          </motion.form>
        ) : (
          <motion.form key="code" {...fade} onSubmit={checkCode} noValidate className="grid gap-8">
            <p className="flex items-start gap-3 rounded-card border border-line bg-paper px-5 py-4 text-[0.9375rem] leading-relaxed text-ink-soft">
              <MailIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted" />
              <span>
                We sent a 6-digit code to <span className="font-medium text-ink">{mask(email)}</span>. It expires in 10
                minutes.
              </span>
            </p>

            <Field label="Verification code" error={codeError}>
              {(p) => (
                <Input
                  {...p}
                  autoFocus
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    setCodeError(undefined)
                  }}
                  className="h-14 max-w-56 text-center font-display text-2xl tracking-[0.5em] tabular-nums"
                />
              )}
            </Field>

            {showPreviewControls && !live && (
              <p className="w-fit rounded-input bg-bone/70 px-3 py-2 text-sm text-ink-soft">
                Preview: no email is sent. The code is <span className="font-medium tabular-nums">{DEMO_OTP}</span>.
              </p>
            )}

            <div className="grid gap-5">
              <Button type="submit" size="lg" variant="accent" className="w-full sm:w-fit" disabled={pending}>
                {pending ? "Checking…" : "Verify"} {!pending && <CheckIcon />}
              </Button>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                {secondsLeft > 0 ? (
                  <span className="text-ink-muted tabular-nums">
                    Resend in {secondsLeft}s
                  </span>
                ) : (
                  <Button type="button" variant="link" className="h-auto p-0" onClick={() => sendCode()}>
                    Resend code
                  </Button>
                )}
                <Button type="button" variant="link" className="h-auto p-0" onClick={() => setStage("email")}>
                  Use a different email
                </Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
