"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { PlusIcon } from "lucide-react"
import { ProfileCard } from "@/components/brand/profile-card"
import { useEmbedded } from "@/components/onboarding/embedded"
import { Field } from "@/components/onboarding/field"
import { StepFooter, StepIntro, StepSection } from "@/components/onboarding/step-parts"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { companies, relatedCompanies } from "@/data/companies"
import { toRecruiterCard } from "@/lib/matching"
import { useJoinStore } from "@/lib/store/join"
import { privacySchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { syncProfile } from "@/lib/leads/sync"
import type { Privacy } from "@/types/profile"

export function PrivacyStep() {
  const router = useRouter()
  const data = useOnboardingStore((s) => s.privacy)
  const profile = useOnboardingStore()
  const update = useOnboardingStore((s) => s.update)
  const submit = useOnboardingStore((s) => s.submit)
  const set = (patch: Partial<Privacy>) => update("privacy", patch)
  const { errors, onContinue } = useStepForm("privacy", privacySchema, data)
  const [pending, setPending] = React.useState(false)
  const embedded = useEmbedded()
  const name = useJoinStore((s) => s.account?.name) ?? ""
  const card = toRecruiterCard({ id: "me", name, profile })

  const employer = profile.employment.company.trim()
  const suggestions = [employer, ...(relatedCompanies[employer] ?? [])].filter(
    (c) => c && !data.blocked.some((b) => b.toLowerCase() === c.toLowerCase())
  )

  function onSubmit() {
    if (embedded) return onContinue()
    onContinue(async () => {
      setPending(true)
      await new Promise((r) => setTimeout(r, 900)) // simulated submit
      submit()
      syncProfile("privacy", true)
      router.push("/verify")
    })
  }

  return (
    <>
      <StepIntro step="privacy" title="You decide who sees what.">
        <p>Last step. Here’s exactly how your profile is shown, and how to keep it from anyone.</p>
      </StepIntro>

      <div className="grid gap-10">
        <StepSection title="Block companies">
          <Field
            label="Companies that should never see you"
            hint="Blocked companies never see your profile in search. Your current employer is blocked for you."
          >
            {(p) => (
              <TagPicker
                {...p}
                value={data.blocked}
                onValueChange={(blocked) => set({ blocked })}
                options={companies}
                itemLabel="company"
                placeholder="Search companies"
              />
            )}
          </Field>
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-muted">Suggested:</span>
              {suggestions.map((c) => (
                <Button
                  key={c}
                  variant="outline"
                  size="sm"
                  onClick={() => set({ blocked: [...data.blocked, c] })}
                >
                  <PlusIcon /> {c}
                  {c === employer && <span className="text-ink-muted"> · your employer</span>}
                </Button>
              ))}
            </div>
          )}
        </StepSection>

        <StepSection title="Your pay band">
          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-[0.9375rem] font-medium">Show my expected pay band on my card</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                {data.showPayBand
                  ? "Recruiters see a rounded band, like ₹45–55 L, before they unlock you."
                  : "Recruiters see the band only after they unlock you. Searches still only include you if their budget meets your minimum."}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                Your current pay is never shown to anyone.
              </span>
            </span>
            <Switch
              checked={data.showPayBand}
              onCheckedChange={(showPayBand) => set({ showPayBand })}
              className="mt-0.5"
              aria-label="Show my expected pay band on my card"
            />
          </label>
        </StepSection>

        <StepSection title="What recruiters see">
          <ProfileCard card={card} interactive={false} />
          <p className="-mt-4 text-sm text-ink-muted">
            Your email, phone number and CV stay locked until a verified recruiter unlocks your profile. You’ll see
            who, and when.
          </p>
        </StepSection>

        <StepSection title="Your consent">
          <div className="grid gap-5" data-invalid={errors.consentReview || errors.consentShare ? true : undefined}>
            <Consent
              checked={data.consentReview}
              onChange={(consentReview) => set({ consentReview })}
              error={errors.consentReview}
              label="The InvOnly team can review my profile and CV to decide on membership."
            />
            <Consent
              checked={data.consentShare}
              onChange={(consentShare) => set({ consentShare })}
              error={errors.consentShare}
              label="Verified recruiters can find my profile in search and unlock my contact details with credits. I’ll see every company that does."
            />
          </div>
        </StepSection>
      </div>

      <StepFooter
        step="privacy"
        onContinue={onSubmit}
        continueLabel="Submit for review"
        variant="accent"
        pending={pending}
      />
    </>
  )
}

function Consent({
  checked,
  onChange,
  label,
  error,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  error?: string
}) {
  const id = React.useId()
  return (
    <div className="grid gap-1.5">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(c) => onChange(c === true)}
          className="mt-0.5"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <label htmlFor={id} className="text-[0.9375rem] leading-relaxed text-ink-soft">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="pl-8 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
