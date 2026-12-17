"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { LocationPicker } from "@/components/onboarding/location-picker"
import { PayInput } from "@/components/onboarding/pay-input"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { allRoleOptions, roleOptions } from "@/data/skills"
import { goalsSchema } from "@/lib/schemas/onboarding"
import { syncProfile } from "@/lib/leads/sync"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { Expectations, Preferences, SearchStatus } from "@/types/profile"

function hike(target?: number, current?: number) {
  if (!target || !current) return undefined
  const pct = Math.round(((target - current) / current) * 100)
  if (pct === 0) return "Same as your current fixed pay."
  return pct > 0 ? `${pct}% above your current fixed pay.` : `${Math.abs(pct)}% below your current fixed pay.`
}

/** Screen 2 of 2: what they want, then submit for review. */
export function GoalsStep() {
  const router = useRouter()
  const prefs = useOnboardingStore((s) => s.preferences)
  const exp = useOnboardingStore((s) => s.expectations)
  const privacy = useOnboardingStore((s) => s.privacy)
  const fn = useOnboardingStore((s) => s.employment.function)
  const currentFixed = useOnboardingStore((s) => s.pay.fixed)
  const update = useOnboardingStore((s) => s.update)
  const submit = useOnboardingStore((s) => s.submit)
  const submittedAt = useOnboardingStore((s) => s.submittedAt)
  const setPrefs = (patch: Partial<Preferences>) => update("preferences", patch)
  const setExp = (patch: Partial<Expectations>) => update("expectations", patch)
  const consent = privacy.consentReview && privacy.consentShare
  const [pending, setPending] = React.useState(false)
  const { errors, onContinue } = useStepForm("goals", goalsSchema, {
    status: prefs.status,
    roles: prefs.roles,
    cities: prefs.cities,
    expected: exp.expected,
    minimum: exp.minimum,
    consent: consent || undefined,
  })

  // Roles for their field first, plus anything already picked
  const roles = Array.from(new Set([...(fn ? (roleOptions[fn] ?? allRoleOptions) : allRoleOptions), ...prefs.roles]))

  function onSubmit() {
    onContinue(async () => {
      setPending(true)
      if (exp.minimum === undefined && exp.expected) setExp({ minimum: exp.expected })
      if (!submittedAt) submit()
      syncProfile("goals", true)
      router.push("/verify")
    })
  }

  return (
    <>
      <StepIntro step="goals" title="What would make you move?">
        <p>Recruiters only find you in searches that match this. You can change it any time.</p>
      </StepIntro>

      <div className="grid gap-10">
        <FieldGroup label="Where are you in your search?" error={errors.status}>
          <ChoiceCards
            type="single"
            aria-label="Where are you in your search?"
            value={prefs.status}
            onValueChange={(v) => setPrefs({ status: v as SearchStatus })}
            options={[
              { value: "active", label: "Actively looking", description: "You’d like to move in the next three months." },
              { value: "open", label: "Open to the right role", description: "Happy where you are, but would talk for something special." },
              { value: "exploring", label: "Just exploring", description: "You’ll only appear for strong matches." },
            ]}
          />
        </FieldGroup>

        <FieldGroup label="Roles you’d consider" hint="Up to 3." error={errors.roles}>
          <ChoiceCards
            type="multiple"
            layout="chips"
            max={3}
            aria-label="Roles you’d consider"
            value={prefs.roles}
            onValueChange={(v) => setPrefs({ roles: v })}
            options={roles.map((r) => ({ value: r, label: r }))}
          />
        </FieldGroup>

        <div className="grid gap-4">
          <Field label="Where you’d work" hint="Up to 5. Any city in India or abroad, or remote." error={errors.cities}>
            {(p) => <LocationPicker {...p} value={prefs.cities} onValueChange={(cities) => setPrefs({ cities })} />}
          </Field>
          <label className="flex items-start justify-between gap-4 rounded-card border border-hairline bg-surface px-4 py-3.5">
            <span>
              <span className="block text-[0.9375rem] font-medium">Open to relocating</span>
              <span className="mt-0.5 block text-sm text-fg-muted">Adds a badge to your profile.</span>
            </span>
            <Switch
              checked={!!prefs.openToRelocate}
              onCheckedChange={(openToRelocate) => setPrefs({ openToRelocate })}
              aria-label="Open to relocating"
              className="mt-0.5"
            />
          </label>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
          <Field label="Expected fixed pay" error={errors.expected} hint={hike(exp.expected, currentFixed)}>
            {(p) => <PayInput {...p} value={exp.expected} onValueChange={(expected) => setExp({ expected })} placeholder="e.g. 45" />}
          </Field>
          <Field
            label="The least you’d move for"
            optional
            error={errors.minimum}
            hint={errors.minimum ? undefined : "Searches below this never include you."}
          >
            {(p) => <PayInput {...p} value={exp.minimum} onValueChange={(minimum) => setExp({ minimum })} placeholder="e.g. 40" />}
          </Field>
        </div>

        <ConsentBox
          checked={consent}
          error={errors.consent}
          onChange={(c) => update("privacy", { consentReview: c, consentShare: c })}
        />
      </div>

      <StepFooter step="goals" onContinue={onSubmit} continueLabel="Submit application" variant="accent" pending={pending} />
    </>
  )
}

function ConsentBox({ checked, onChange, error }: { checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  const id = React.useId()
  return (
    <div className="grid gap-1.5" data-invalid={error ? true : undefined}>
      <div className="flex items-start gap-3 rounded-card border border-hairline bg-surface px-4 py-4">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(c) => onChange(c === true)}
          className="mt-0.5"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <label htmlFor={id} className="text-[0.9375rem] leading-relaxed text-fg-soft">
          InvOnly can review my profile, and verified recruiters can find it in search. My email, phone and CV stay
          locked until a recruiter unlocks me, and I’ll see every company that does. My current employer is
          blocked automatically.
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="pl-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
