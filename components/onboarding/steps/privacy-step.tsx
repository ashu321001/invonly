"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { EyeOffIcon, PlusIcon } from "lucide-react"
import { Eyebrow } from "@/components/brand/eyebrow"
import { PayRange } from "@/components/brand/pay-range"
import { Field } from "@/components/onboarding/field"
import { StepFooter, StepIntro, StepSection } from "@/components/onboarding/step-parts"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { companies, relatedCompanies } from "@/data/companies"
import { privacySchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { Privacy } from "@/types/profile"

const functionLabel = {
  product: "Product",
  engineering: "Engineering",
  "data-ml": "Data and ML",
  "eng-management": "Engineering management",
} as const

export function PrivacyStep() {
  const router = useRouter()
  const data = useOnboardingStore((s) => s.privacy)
  const profile = useOnboardingStore()
  const update = useOnboardingStore((s) => s.update)
  const submit = useOnboardingStore((s) => s.submit)
  const set = (patch: Partial<Privacy>) => update("privacy", patch)
  const { errors, onContinue } = useStepForm("privacy", privacySchema, data)
  const [pending, setPending] = React.useState(false)

  const employer = profile.employment.company.trim()
  const suggestions = [employer, ...(relatedCompanies[employer] ?? [])].filter(
    (c) => c && !data.blocked.some((b) => b.toLowerCase() === c.toLowerCase())
  )

  function onSubmit() {
    onContinue(async () => {
      setPending(true)
      await new Promise((r) => setTimeout(r, 900)) // simulated submit
      submit()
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
            hint="Blocked companies can’t see your profile, not even anonymously."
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

        <StepSection title="Your pay">
          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-[0.9375rem] font-medium">Hide my pay until I accept an introduction</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                {data.hidePay
                  ? "Companies see only that you’re in range for their role."
                  : "Companies will see your target pay range on your anonymous profile."}
              </span>
            </span>
            <Switch checked={data.hidePay} onCheckedChange={(hidePay) => set({ hidePay })} className="mt-0.5" />
          </label>
        </StepSection>

        <StepSection title="What companies see first">
          <article className="rounded-card border border-line bg-paper p-6" aria-label="Preview of your anonymous profile">
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>Anonymous member</Eyebrow>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <EyeOffIcon className="size-3.5" /> Name hidden
              </span>
            </div>
            <h3 className="mt-3 font-display text-h3">
              {profile.employment.title || "Your title"}
              {profile.employment.totalYears ? ` · ${profile.employment.totalYears} years` : ""}
            </h3>
            <p className="mt-1 text-ink-soft">
              {profile.employment.function ? functionLabel[profile.employment.function] : "Your function"} ·{" "}
              {profile.preferences.cities.join(", ") || "Your cities"}
            </p>
            {profile.education.skills.length > 0 && (
              <p className="mt-3 text-sm text-ink-muted">{profile.education.skills.slice(0, 5).join(" · ")}</p>
            )}
            <div className="mt-4 border-t border-line pt-4">
              {data.hidePay || !profile.expectations.expected ? (
                <PayRange min={0} max={0} hidden />
              ) : (
                <PayRange
                  min={profile.expectations.minimum ?? profile.expectations.expected}
                  max={profile.expectations.expected}
                  size="sm"
                />
              )}
            </div>
          </article>
          <p className="-mt-4 text-sm text-ink-muted">
            Your name, employer, college and CV are shared only after you accept an introduction.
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
              label="Partner companies can see my anonymous summary and request an introduction."
            />
          </div>
        </StepSection>
      </div>

      <StepFooter step="privacy" onContinue={onSubmit} continueLabel="Submit for review" variant="accent" pending={pending} />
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
