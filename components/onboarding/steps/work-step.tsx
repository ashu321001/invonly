"use client"

import { ChoiceCards } from "@/components/brand/choice-card"
import { CvUploader } from "@/components/onboarding/cv-uploader"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { PayInput } from "@/components/onboarding/pay-input"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { SuggestInput } from "@/components/onboarding/suggest-input"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { companies } from "@/data/companies"
import { functionOptions } from "@/lib/format-labels"
import { workSchema } from "@/lib/schemas/onboarding"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { CurrentPay, Employment, JobFunction, NoticeDays } from "@/types/profile"

const notices: { value: NoticeDays; label: string }[] = [
  { value: 0, label: "Immediately" },
  { value: 15, label: "15 days" },
  { value: 30, label: "30 days" },
  { value: 60, label: "60 days" },
  { value: 90, label: "90 days" },
]

/** Screen 1 of 2: current role, field, experience, pay and notice, with an optional CV. */
export function WorkStep() {
  const firstName = useJoinStore((s) => s.account?.name.split(" ")[0])
  const employment = useOnboardingStore((s) => s.employment)
  const pay = useOnboardingStore((s) => s.pay)
  const cv = useOnboardingStore((s) => s.cv)
  const update = useOnboardingStore((s) => s.update)
  const complete = useOnboardingStore((s) => s.complete)
  const setJob = (patch: Partial<Employment>) => update("employment", patch)
  const setPay = (patch: Partial<CurrentPay>) => update("pay", patch)
  const { errors, onContinue } = useStepForm("work", workSchema, {
    title: employment.title,
    company: employment.company,
    function: employment.function,
    totalYears: employment.totalYears,
    fixed: pay.fixed,
    noticeDays: pay.noticeDays,
  })

  return (
    <>
      <StepIntro step="work" title={firstName ? `Nice to meet you, ${firstName}. What do you do?` : "What do you do?"}>
        <p>Takes about a minute. Recruiters search on this, so be accurate.</p>
      </StepIntro>

      <div className="grid gap-8">
        <CvUploader compact />

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
          <Field label="Job title" error={errors.title}>
            {(p) => (
              <Input
                {...p}
                value={employment.title}
                onChange={(e) => setJob({ title: e.target.value })}
                placeholder="e.g. Senior Product Manager"
                autoComplete="organization-title"
              />
            )}
          </Field>
          <Field label="Company" error={errors.company} hint="Current or most recent.">
            {(p) => (
              <SuggestInput
                {...p}
                value={employment.company}
                onValueChange={(company) => setJob({ company })}
                options={companies}
                placeholder="e.g. Razorpay"
              />
            )}
          </Field>
        </div>

        <FieldGroup label="Your field" error={errors.function}>
          <ChoiceCards
            type="single"
            layout="chips"
            aria-label="Your field"
            value={employment.function}
            onValueChange={(v) => setJob({ function: v as JobFunction })}
            options={functionOptions}
          />
        </FieldGroup>

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
          <Field label="Total experience" error={errors.totalYears}>
            {(p) => (
              <Select
                value={employment.totalYears !== undefined ? String(employment.totalYears) : undefined}
                onValueChange={(v) => setJob({ totalYears: Number(v) })}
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
          <Field label="Notice period" error={errors.noticeDays}>
            {(p) => (
              <Select
                value={pay.noticeDays !== undefined ? String(pay.noticeDays) : undefined}
                onValueChange={(v) => setPay({ noticeDays: Number(v) as NoticeDays })}
              >
                <SelectTrigger id={p.id} aria-describedby={p["aria-describedby"]} aria-invalid={p["aria-invalid"]}>
                  <SelectValue placeholder="Choose one" />
                </SelectTrigger>
                <SelectContent>
                  {notices.map((n) => (
                    <SelectItem key={n.value} value={String(n.value)}>
                      {n.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </Field>
        </div>

        <Field
          label="Current fixed pay"
          error={errors.fixed}
          hint="A year, in lakhs. Never shown to recruiters, even after they unlock you."
        >
          {(p) => <PayInput {...p} value={pay.fixed} onValueChange={(fixed) => setPay({ fixed })} placeholder="e.g. 32" />}
        </Field>
      </div>

      <StepFooter
        step="work"
        onContinue={() => {
          if (cv) complete("cv")
          onContinue()
        }}
      />
    </>
  )
}
