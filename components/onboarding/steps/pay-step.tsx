"use client"

import { LockIcon } from "lucide-react"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { PayInput } from "@/components/onboarding/pay-input"
import { StepFooter, StepIntro, StepSection } from "@/components/onboarding/step-parts"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { formatLakhs } from "@/lib/format"
import { paySchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { CurrentPay, NoticeDays } from "@/types/profile"

const notices: { value: NoticeDays; label: string }[] = [
  { value: 0, label: "No notice / immediate" },
  { value: 15, label: "15 days" },
  { value: 30, label: "30 days" },
  { value: 60, label: "60 days" },
  { value: 90, label: "90 days" },
]

const vesting = ["4 years, 1-year cliff", "4 years, monthly", "3 years", "Other"]

export function PayStep() {
  const data = useOnboardingStore((s) => s.pay)
  const update = useOnboardingStore((s) => s.update)
  const set = (patch: Partial<CurrentPay>) => update("pay", patch)
  const { errors, onContinue } = useStepForm("pay", paySchema, data)

  const cash = (data.fixed ?? 0) + (data.variable ?? 0)

  return (
    <>
      <StepIntro step="pay" title="What do you earn today?">
        <p>So the recruiters who find you can offer a real step up.</p>
      </StepIntro>

      <p className="-mt-4 mb-10 flex items-start gap-2.5 rounded-input bg-bone/60 px-4 py-3 text-sm leading-relaxed text-ink-soft">
        <LockIcon className="mt-0.5 size-4 shrink-0" />
        Never shown to recruiters, even after they unlock you. It helps us check your expectations.
      </p>

      <div className="grid gap-10">
        <StepSection title="Pay">
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
            <Field label="Fixed pay" error={errors.fixed}>
              {(p) => <PayInput {...p} value={data.fixed} onValueChange={(fixed) => set({ fixed })} placeholder="e.g. 42" />}
            </Field>
            <Field label="Variable or bonus" optional error={errors.variable}>
              {(p) => <PayInput {...p} value={data.variable} onValueChange={(variable) => set({ variable })} />}
            </Field>
          </div>

          <FieldGroup label="Do you have ESOPs or RSUs?" error={errors.hasEsops}>
            <ChoiceCards
              type="single"
              layout="chips"
              aria-label="Do you have ESOPs or RSUs?"
              value={data.hasEsops}
              onValueChange={(v) => set({ hasEsops: v as "yes" | "no" })}
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
            />
          </FieldGroup>

          {data.hasEsops === "yes" && (
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              <Field label="Value vesting each year" hint="A rough estimate is fine." error={errors.esopValue}>
                {(p) => <PayInput {...p} showFull={false} value={data.esopValue} onValueChange={(esopValue) => set({ esopValue })} />}
              </Field>
              <Field label="Vesting schedule" optional>
                {(p) => (
                  <Select value={data.esopVesting} onValueChange={(esopVesting) => set({ esopVesting })}>
                    <SelectTrigger id={p.id} aria-describedby={p["aria-describedby"]}>
                      <SelectValue placeholder="Choose one" />
                    </SelectTrigger>
                    <SelectContent>
                      {vesting.map((v) => (
                        <SelectItem key={v} value={v}>
                          {v}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </Field>
            </div>
          )}

          {cash > 0 && (
            <div className="rounded-card border border-line bg-paper px-5 py-4" aria-live="polite">
              <p className="text-sm text-ink-muted">Your cash compensation</p>
              <p className="mt-1 font-display text-h2 tabular-nums">{formatLakhs(cash)} a year</p>
              {data.hasEsops === "yes" && data.esopValue ? (
                <p className="mt-1 text-sm text-ink-muted">Plus about {formatLakhs(data.esopValue)} a year in equity</p>
              ) : null}
            </div>
          )}
        </StepSection>

        <StepSection title="Notice period">
          <Field label="Notice period in your contract" error={errors.noticeDays}>
            {(p) => (
              <Select
                value={data.noticeDays !== undefined ? String(data.noticeDays) : undefined}
                onValueChange={(v) => set({ noticeDays: Number(v) as NoticeDays })}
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

          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-[0.9375rem] font-medium">I’m already serving notice</span>
              <span className="block text-sm text-ink-muted">We’ll prioritise roles that can move quickly.</span>
            </span>
            <Switch checked={data.servingNotice} onCheckedChange={(servingNotice) => set({ servingNotice })} />
          </label>

          {data.servingNotice && (
            <Field label="Last working day" error={errors.lastDay}>
              {(p) => (
                <Input {...p} type="date" value={data.lastDay ?? ""} onChange={(e) => set({ lastDay: e.target.value })} />
              )}
            </Field>
          )}

          <FieldGroup label="Can your notice be bought out?" optional>
            <ChoiceCards
              type="single"
              layout="chips"
              aria-label="Can your notice be bought out?"
              value={data.buyout}
              onValueChange={(v) => set({ buyout: v as CurrentPay["buyout"] })}
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
                { value: "unsure", label: "Not sure" },
              ]}
            />
          </FieldGroup>
        </StepSection>
      </div>

      <StepFooter step="pay" onContinue={() => onContinue()} />
    </>
  )
}
