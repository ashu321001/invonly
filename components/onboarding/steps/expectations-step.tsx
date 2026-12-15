"use client"

import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { PayInput } from "@/components/onboarding/pay-input"
import { StepFooter, StepIntro, StepSection } from "@/components/onboarding/step-parts"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { expectationsSchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { Expectations } from "@/types/profile"

const reasons = [
  "Bigger scope",
  "Better pay",
  "A stronger team",
  "Learning has slowed",
  "Company direction",
  "Location",
  "Work–life balance",
  "Restructuring or layoffs",
]

function hike(target?: number, current?: number) {
  if (!target || !current) return null
  const pct = Math.round(((target - current) / current) * 100)
  if (pct === 0) return "Same as your current fixed pay"
  return pct > 0 ? `${pct}% above your current fixed pay` : `${Math.abs(pct)}% below your current fixed pay`
}

export function ExpectationsStep() {
  const data = useOnboardingStore((s) => s.expectations)
  const currentFixed = useOnboardingStore((s) => s.pay.fixed)
  const update = useOnboardingStore((s) => s.update)
  const set = (patch: Partial<Expectations>) => update("expectations", patch)
  const { errors, onContinue } = useStepForm("expectations", expectationsSchema, data)

  return (
    <>
      <StepIntro step="expectations" title="Pay and timing.">
        <p>Be honest here. Recruiters filter by it, so you only meet budgets that work for you.</p>
      </StepIntro>

      <div className="grid gap-10">
        <StepSection title="Pay you’re looking for">
          <Field label="Target fixed pay" error={errors.expected} hint={hike(data.expected, currentFixed)}>
            {(p) => <PayInput {...p} value={data.expected} onValueChange={(expected) => set({ expected })} placeholder="e.g. 55" />}
          </Field>
          <Field
            label="The least you’d move for"
            error={errors.minimum}
            hint={errors.minimum ? undefined : "Searches with a budget below this never include you."}
          >
            {(p) => <PayInput {...p} value={data.minimum} onValueChange={(minimum) => set({ minimum })} placeholder="e.g. 48" />}
          </Field>
        </StepSection>

        <StepSection title="Why now">
          <FieldGroup label="What would make you move?" hint="Up to 3." error={errors.reasons}>
            <ChoiceCards
              type="multiple"
              layout="chips"
              max={3}
              aria-label="What would make you move?"
              value={data.reasons}
              onValueChange={(v) => set({ reasons: v })}
              options={reasons.map((r) => ({ value: r, label: r }))}
            />
          </FieldGroup>
          <Field label="Anything else we should know?" optional>
            {(p) => (
              <Textarea
                {...p}
                value={data.note}
                onChange={(e) => set({ note: e.target.value })}
                placeholder="e.g. I’d like to move from payments infra to a product-facing team."
                maxLength={400}
              />
            )}
          </Field>
        </StepSection>

        <StepSection title="Offers">
          <FieldGroup label="Do you have an offer in hand?" error={errors.offerInHand}>
            <ChoiceCards
              type="single"
              layout="chips"
              aria-label="Do you have an offer in hand?"
              value={data.offerInHand}
              onValueChange={(v) => set({ offerInHand: v as "yes" | "no" })}
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
            />
          </FieldGroup>
          {data.offerInHand === "yes" && (
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              <Field label="Offer’s fixed pay" error={errors.offerAmount}>
                {(p) => <PayInput {...p} value={data.offerAmount} onValueChange={(offerAmount) => set({ offerAmount })} />}
              </Field>
              <Field label="Decision needed by" optional>
                {(p) => (
                  <Input {...p} type="date" value={data.offerDeadline ?? ""} onChange={(e) => set({ offerDeadline: e.target.value })} />
                )}
              </Field>
            </div>
          )}
        </StepSection>
      </div>

      <StepFooter step="expectations" onContinue={() => onContinue()} />
    </>
  )
}
