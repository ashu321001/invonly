"use client"

import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { MonthYear } from "@/components/onboarding/month-year"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { SuggestInput } from "@/components/onboarding/suggest-input"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { companies } from "@/data/companies"
import { employmentSchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { Employment, JobFunction } from "@/types/profile"

const functions: { value: JobFunction; label: string }[] = [
  { value: "product", label: "Product" },
  { value: "engineering", label: "Engineering" },
  { value: "data-ml", label: "Data and ML" },
  { value: "eng-management", label: "Engineering management" },
]

export function EmploymentStep() {
  const data = useOnboardingStore((s) => s.employment)
  const update = useOnboardingStore((s) => s.update)
  const set = (patch: Partial<Employment>) => update("employment", patch)
  const { errors, onContinue } = useStepForm("employment", employmentSchema, data)

  return (
    <>
      <StepIntro step="employment" title="Where do you work now?">
        <p>Recruiters see your title and the kind of company you’re at, never its name, until they unlock you.</p>
      </StepIntro>

      <div className="grid gap-8">
        <Field label="Company" error={errors.company}>
          {(p) => (
            <SuggestInput
              {...p}
              value={data.company}
              onValueChange={(company) => set({ company })}
              options={companies}
              placeholder="Start typing, e.g. Razorpay"
            />
          )}
        </Field>

        <Field label="Job title" error={errors.title} hint="As it appears on your offer letter or LinkedIn.">
          {(p) => (
            <Input
              {...p}
              value={data.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="e.g. Senior Software Engineer"
              autoComplete="organization-title"
            />
          )}
        </Field>

        <FieldGroup label="What do you do?" error={errors.function}>
          <ChoiceCards
            type="single"
            layout="chips"
            aria-label="What do you do?"
            value={data.function}
            onValueChange={(v) => set({ function: v as JobFunction })}
            options={functions}
          />
        </FieldGroup>

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
          <Field label="Started this role" error={errors.startedOn}>
            {(p) => <MonthYear {...p} value={data.startedOn} onValueChange={(startedOn) => set({ startedOn })} />}
          </Field>

          <Field label="Total experience" error={errors.totalYears}>
            {(p) => (
              <Select
                value={data.totalYears !== undefined ? String(data.totalYears) : undefined}
                onValueChange={(v) => set({ totalYears: Number(v) })}
              >
                <SelectTrigger id={p.id} aria-describedby={p["aria-describedby"]} aria-invalid={p["aria-invalid"]}>
                  <SelectValue placeholder="Years" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 26 }, (_, i) => i).map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y === 0 ? "Less than a year" : y === 25 ? "25+ years" : `${y} ${y === 1 ? "year" : "years"}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </Field>
        </div>
      </div>

      <StepFooter step="employment" onContinue={() => onContinue()} />
    </>
  )
}
