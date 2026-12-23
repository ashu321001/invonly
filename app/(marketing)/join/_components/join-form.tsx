"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon, CheckIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { DEMO_INVITE_CODE, findInvite, inviteCodeBody } from "@/data/invites"
import { signUpSchema, type SignUpInput, type SignUpValues } from "@/lib/schemas/join"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { useAccountStore } from "@/lib/store/account"
import { cn } from "@/lib/utils"
import { recordCandidateLead } from "@/app/_actions/leads"
import { completeCandidateSignup, startCandidateSignup } from "@/app/_actions/account"
import { checkInviteCode } from "@/app/_actions/invites"
import { CodeForm } from "@/components/auth/code-form"
import { Turnstile, turnstileOn } from "@/components/auth/turnstile"
import { clearLocalData } from "@/lib/account/apply"
import type { SignupInput } from "@/lib/leads/schemas"
import { newLeadId, quietly, readSource } from "@/lib/leads/client"
import type { Invite } from "@/types"

const FIRST_STEP = "/onboarding/work"
const noop = () => () => {}

type CodeStatus = { kind: "idle" } | { kind: "checking" } | { kind: "ok"; invite: Invite } | { kind: "error"; message: string }

/** Check an invite code: in the database when it’s on, else against the demo codes. */
async function lookUp(code: string): Promise<CodeStatus> {
  const full = `IO-${code}`
  const res = await checkInviteCode(full).catch(() => null)
  let found: Invite | undefined
  if (res?.ok && res.live) {
    found = res.status === "unknown" || !res.inviter ? undefined : { code: full, status: res.status, inviter: res.inviter }
  } else {
    found = findInvite(full)
  }
  if (!found) return { kind: "error", message: "We don’t recognise that code. Check it, or leave it blank." }
  if (found.status === "used") return { kind: "error", message: "That code has already been used. Leave it blank to join anyway." }
  return { kind: "ok", invite: found }
}

export function JoinForm() {
  const hydrated = useJoinHydrated()
  if (!hydrated) {
    return (
      <div className="grid gap-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-3 w-32 bg-bone" />
        <Skeleton className="h-10 w-3/4 bg-bone" />
        <Skeleton className="mt-6 h-12 w-full bg-bone" />
        <Skeleton className="h-12 w-full bg-bone" />
      </div>
    )
  }
  return <AccountForm />
}

function AccountForm() {
  const router = useRouter()
  const { invite, account, saveAccount, acceptInvite, applyWithoutInvite } = useJoinStore()
  const demo = useAccountStore((s) => s.me?.mode === "demo")
  const [pending, setPending] = React.useState<SignupInput | null>(null)
  const [serverError, setServerError] = React.useState<string>()
  const [human, setHuman] = React.useState("")
  // Sent here from sign-in with an email that has no application yet
  const fromSignIn = React.useSyncExternalStore(
    noop,
    () => {
      const q = new URLSearchParams(window.location.search)
      return q.get("new") === "1" ? (q.get("email") ?? "") : ""
    },
    () => ""
  )
  const ids = {
    name: React.useId(),
    email: React.useId(),
    phone: React.useId(),
    consent: React.useId(),
    code: React.useId(),
  }

  // A shared link like /join?code=IO-AB12 fills in the code
  const shared = React.useSyncExternalStore(
    noop,
    () => inviteCodeBody(new URLSearchParams(window.location.search).get("code") ?? ""),
    () => ""
  )
  const [typed, setTyped] = React.useState<string | null>(null)
  const code = typed ?? (shared || (invite ? inviteCodeBody(invite.code) : ""))
  const wantsCode = React.useSyncExternalStore(noop, () => window.location.hash === "#invite", () => false)
  const [codeOpen, setCodeOpen] = React.useState(false)
  const showCode = codeOpen || wantsCode || code.length > 0
  const [codeStatus, setCodeStatus] = React.useState<CodeStatus>(
    invite && !typed ? { kind: "ok", invite } : { kind: "idle" }
  )

  // Check a shared code as soon as the page opens
  React.useEffect(() => {
    if (!shared || typed !== null || (invite && inviteCodeBody(invite.code) === shared)) return
    let cancelled = false
    lookUp(shared).then((s) => {
      if (cancelled) return
      setCodeStatus(s)
      if (s.kind === "ok") acceptInvite(s.invite)
    })
    return () => {
      cancelled = true
    }
  }, [shared, typed, invite, acceptInvite])

  async function checkCode(): Promise<boolean> {
    if (!code) {
      applyWithoutInvite()
      setCodeStatus({ kind: "idle" })
      return true
    }
    if (codeStatus.kind === "ok" && inviteCodeBody(codeStatus.invite.code) === code) return true
    if (code.length < 4) {
      setCodeStatus({ kind: "error", message: "Invite codes have four characters after IO-." })
      return false
    }
    setCodeStatus({ kind: "checking" })
    const s = await lookUp(code)
    setCodeStatus(s)
    if (s.kind === "ok") acceptInvite(s.invite)
    return s.kind === "ok"
  }

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput, unknown, SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",
    defaultValues: {
      name: account?.name ?? "",
      email: account?.email ?? (typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("email") ?? "")),
      phone: account?.phone ?? "",
    },
  })

  async function onSubmit(values: SignUpValues, event?: React.BaseSyntheticEvent) {
    const form = event?.target instanceof HTMLFormElement ? event.target : null
    const trap = form?.elements.namedItem("website")
    const website = trap instanceof HTMLInputElement ? trap.value : ""
    setServerError(undefined)
    if (!(await checkCode())) {
      document.getElementById(ids.code)?.focus()
      return
    }
    const join = useJoinStore.getState()
    const details: SignupInput = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      path: join.path,
      inviteCode: join.invite?.code,
      answers: {},
      source: readSource(),
      website: website || undefined,
    }

    // With sign-in on, we email a code first and create the account once it’s confirmed
    if (turnstileOn && !human) return setServerError("One second: we’re checking you’re not a bot. Try again in a moment.")
    const started = await startCandidateSignup(details, human)
    if (!started.ok) return setServerError(started.error)
    saveAccount({ name: values.name, email: values.email, phone: values.phone })
    if (started.live) return setPending(details)

    // Sign-in off: save the lead straight away; the same id is reused if they come back and edit
    const leadId = join.leadId ?? newLeadId()
    join.setLeadId(leadId)
    quietly(() => recordCandidateLead({ ...details, leadId }))
    toast.success("Account created. Two quick screens and your application is in.")
    router.push(FIRST_STEP)
  }

  if (pending) {
    return (
      <section>
        <Eyebrow rule tone="accent">
          Check your email
        </Eyebrow>
        <h1 className="mt-6 font-display text-h1">Confirm it’s you.</h1>
        <div className="mt-8">
          <CodeForm
            email={pending.email}
            submitLabel="Create account"
            onVerify={async (c) => {
              const done = await completeCandidateSignup(pending.email, c)
              if (!done.ok) return done.error
              if (done.existing) {
                // Already applied: drop what was typed here and load their saved application
                clearLocalData()
                window.location.assign(`${done.next}?hi=back`)
                return
              }
              useJoinStore.getState().setLeadId(done.leadId)
              toast.success("Account created. Two quick screens and your application is in.")
              window.location.assign(done.next)
            }}
            onResend={async () => {
              const again = await startCandidateSignup(pending)
              return again.ok ? undefined : again.error
            }}
            onChangeEmail={() => setPending(null)}
          />
        </div>
      </section>
    )
  }

  const describedBy = (field: "name" | "email" | "phone", hint?: string) =>
    [errors[field] ? `${ids[field]}-error` : null, hint].filter(Boolean).join(" ") || undefined
  const inviter = codeStatus.kind === "ok" ? codeStatus.invite.inviter : null

  return (
    <section>
      <Eyebrow rule tone="accent">
        {inviter ? `Invited by ${inviter.name}` : "Apply to InvOnly"}
      </Eyebrow>
      <h1 className="mt-6 font-display text-h1">Apply in 2 minutes.</h1>
      {fromSignIn && (
        <p role="status" className="mt-4 rounded-input border border-hairline-strong bg-white/[0.03] px-4 py-3 text-sm text-fg-soft">
          We couldn’t find an application for <span className="font-medium text-fg">{fromSignIn}</span>. Apply below;
          it takes 2 minutes.
        </p>
      )}
      <p className="mt-4 text-lede text-ink-soft">
        Tell us about your work and what you want. A person reviews every application. If you’re a top performer,
        you’re in. Free, always.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-10 grid gap-6">
        {/* Spam trap: hidden from people and screen readers; bots fill it in */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <Field id={ids.name} label="Full name" error={errors.name?.message}>
          <Input
            id={ids.name}
            autoComplete="name"
            placeholder="As it appears on your CV"
            aria-invalid={!!errors.name || undefined}
            aria-describedby={describedBy("name")}
            {...register("name")}
          />
        </Field>

        <Field id={ids.email} label="Email" hint="We’ll send a 6-digit code to confirm it." error={errors.email?.message}>
          <Input
            id={ids.email}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email || undefined}
            aria-describedby={describedBy("email", `${ids.email}-hint`)}
            {...register("email")}
          />
        </Field>

        <Field
          id={ids.phone}
          label="Mobile number"
          hint="Shared only with recruiters who unlock you. Never shown in search."
          error={errors.phone?.message}
        >
          <div className="relative">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-base text-ink-muted"
            >
              +91
            </span>
            <Input
              id={ids.phone}
              type="tel"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder="98765 43210"
              className="pl-12 tabular-nums"
              aria-invalid={!!errors.phone || undefined}
              aria-describedby={describedBy("phone", `${ids.phone}-hint`)}
              {...register("phone")}
            />
          </div>
        </Field>

        {showCode ? (
          <div className="grid gap-2">
            <Label htmlFor={ids.code}>
              Invite code <span className="font-normal text-ink-muted">(optional)</span>
            </Label>
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center tracking-[0.12em] text-ink-muted"
              >
                IO-
              </span>
              <Input
                id={ids.code}
                value={code}
                onChange={(e) => {
                  setTyped(inviteCodeBody(e.target.value))
                  setCodeStatus({ kind: "idle" })
                }}
                onBlur={() => {
                  if (code.length === 4) void checkCode()
                }}
                placeholder="XXXX"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="pl-12 tracking-[0.12em]"
                aria-invalid={codeStatus.kind === "error" || undefined}
                aria-describedby={`${ids.code}-msg`}
              />
              {codeStatus.kind === "checking" && (
                <Loader2Icon className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-ink-muted" />
              )}
              {codeStatus.kind === "ok" && (
                <CheckIcon className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-positive" />
              )}
            </div>
            <p
              id={`${ids.code}-msg`}
              role={codeStatus.kind === "error" ? "alert" : undefined}
              className={cn("text-sm", codeStatus.kind === "error" ? "text-destructive" : "text-ink-muted")}
            >
              {codeStatus.kind === "error"
                ? codeStatus.message
                : codeStatus.kind === "ok"
                  ? `Invited by ${codeStatus.invite.inviter.name}. Invited applications are reviewed first.`
                  : "From a member’s invite. Invited applications are reviewed first."}
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCodeOpen(true)}
            className="w-fit text-sm text-fg-soft underline decoration-fg-muted/50 underline-offset-4 hover:text-fg"
          >
            Have an invite code?
          </button>
        )}

        <div className="grid gap-2">
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="consent"
              render={({ field }) => (
                <Checkbox
                  id={ids.consent}
                  className="mt-0.5"
                  checked={field.value === true}
                  onCheckedChange={(c) => field.onChange(c === true ? true : undefined)}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.consent || undefined}
                  aria-describedby={errors.consent ? `${ids.consent}-error` : undefined}
                />
              )}
            />
            <Label htmlFor={ids.consent} className="block text-[0.9375rem] leading-relaxed font-normal text-ink-soft">
              I agree to the{" "}
              <a href="/terms" target="_blank" className="text-fg underline underline-offset-4">Terms</a> and{" "}
              <a href="/privacy" target="_blank" className="text-fg underline underline-offset-4">Privacy Policy</a>.
            </Label>
          </div>
          {errors.consent && (
            <p id={`${ids.consent}-error`} role="alert" className="pl-8 text-sm text-destructive">
              {errors.consent.message}
            </p>
          )}
        </div>

        <Turnstile onToken={setHuman} />
        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2Icon className="animate-spin" /> Starting your application
            </>
          ) : (
            <>
              Apply now <ArrowRightIcon />
            </>
          )}
        </Button>
        <p className="text-center text-sm text-ink-muted">
          Already a member?{" "}
          <Link href="/login" className="text-fg underline underline-offset-4">
            Sign in
          </Link>
        </p>
        {demo && (
          <p className="rounded-input border border-dashed border-ink/20 px-4 py-3 text-sm text-ink-muted">
            Preview: try <span className="font-medium text-ink">{DEMO_INVITE_CODE}</span> for a working invite, or{" "}
            <span className="font-medium text-ink">IO-7K2M</span> to see a used one.
          </p>
        )}
      </form>
    </section>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className={cn("text-sm text-ink-muted")}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}
