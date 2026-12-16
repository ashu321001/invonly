"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { checkEligibility, isComplete } from "@/lib/eligibility"
import { signUpSchema, type SignUpInput, type SignUpValues } from "@/lib/schemas/join"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { cn } from "@/lib/utils"
import { recordCandidateLead } from "@/app/_actions/leads"
import { completeCandidateSignup, startCandidateSignup } from "@/app/_actions/account"
import { CodeForm } from "@/components/auth/code-form"
import type { SignupInput } from "@/lib/leads/schemas"
import { newLeadId, quietly, readSource } from "@/lib/leads/client"

export function SignUpForm() {
  const hydrated = useJoinHydrated()
  const answers = useJoinStore((s) => s.answers)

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

  // Eligibility comes first; send people back gently rather than redirecting
  if (!isComplete(answers) || checkEligibility(answers).length > 0) {
    return (
      <section>
        <Eyebrow rule>One step first</Eyebrow>
        <h1 className="mt-6 font-display text-h1">Start with three quick questions.</h1>
        <p className="mt-4 text-lede text-ink-soft">
          They check InvOnly is right for you before you create an account. Under a minute.
        </p>
        <Button asChild size="lg" className="mt-10">
          <Link href="/join/eligibility">
            Begin <ArrowRightIcon />
          </Link>
        </Button>
      </section>
    )
  }

  return <AccountForm />
}

function AccountForm() {
  const router = useRouter()
  const { invite, account, saveAccount } = useJoinStore()
  const [pending, setPending] = React.useState<SignupInput | null>(null)
  const [serverError, setServerError] = React.useState<string>()
  const ids = {
    name: React.useId(),
    email: React.useId(),
    phone: React.useId(),
    consent: React.useId(),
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
      email: account?.email ?? "",
      phone: account?.phone ?? "",
    },
  })

  async function onSubmit(values: SignUpValues, event?: React.BaseSyntheticEvent) {
    const form = event?.target instanceof HTMLFormElement ? event.target : null
    const trap = form?.elements.namedItem("website")
    const website = trap instanceof HTMLInputElement ? trap.value : ""
    setServerError(undefined)
    const join = useJoinStore.getState()
    const details: SignupInput = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      path: join.path,
      inviteCode: join.invite?.code,
      answers: { experience: join.answers.experience, discipline: join.answers.discipline, location: join.answers.location },
      source: readSource(),
      website: website || undefined,
    }

    // With sign-in on, we email a code first and create the account once it’s confirmed
    const started = await startCandidateSignup(details)
    if (!started.ok) return setServerError(started.error)
    saveAccount({ name: values.name, email: values.email, phone: values.phone })
    if (started.live) return setPending(details)

    // Sign-in off: save the lead straight away; the same id is reused if they come back and edit
    const leadId = join.leadId ?? newLeadId()
    join.setLeadId(leadId)
    quietly(() =>
      recordCandidateLead({
        leadId,
        name: values.name,
        email: values.email,
        phone: values.phone,
        path: join.path,
        inviteCode: join.invite?.code,
        answers: {
          experience: join.answers.experience,
          discipline: join.answers.discipline,
          location: join.answers.location,
        },
        source: readSource(),
        website: website || undefined,
      })
    )
    toast.success("Account created. Let’s build your profile.")
    router.push("/onboarding/cv")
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
            onVerify={async (code) => {
              const done = await completeCandidateSignup(pending.email, code)
              if (!done.ok) return done.error
              useJoinStore.getState().setLeadId(done.leadId)
              toast.success("Account created. Let’s build your profile.")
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

  const describedBy = (field: keyof SignUpInput, hint?: string) =>
    [errors[field] ? `${ids[field]}-error` : null, hint].filter(Boolean).join(" ") || undefined

  return (
    <section>
      {invite && (
        <Badge variant="secondary" className="mb-5">
          Invited by {invite.inviter.name}
        </Badge>
      )}
      <Eyebrow rule tone="accent">
        You’re eligible
      </Eyebrow>
      <h1 className="mt-6 font-display text-h1">Create your account.</h1>
      <p className="mt-4 text-lede text-ink-soft">
        Next we’ll ask about your work, one topic at a time. Everything saves as you go.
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

        <Field
          id={ids.email}
          label="Email"
          hint="Personal email is best. We’ll confirm your workplace separately."
          error={errors.email?.message}
        >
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
          hint="Only for account security. We never call you about jobs."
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
              <a href="/privacy" target="_blank" className="text-fg underline underline-offset-4">Privacy Policy</a>, and to
              InvOnly keeping my email and phone number locked until a verified recruiter unlocks my profile.
            </Label>
          </div>
          {errors.consent && (
            <p id={`${ids.consent}-error`} role="alert" className="pl-8 text-sm text-destructive">
              {errors.consent.message}
            </p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2 w-full sm:w-fit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2Icon className="animate-spin" /> Creating your account
            </>
          ) : (
            <>
              Create account <ArrowRightIcon />
            </>
          )}
        </Button>
        <p className="text-sm text-ink-muted">Free, always. We never charge you for a job.</p>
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
