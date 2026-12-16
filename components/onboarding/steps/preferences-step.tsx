"use client"

import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { LocationPicker } from "@/components/onboarding/location-picker"
import { Switch } from "@/components/ui/switch"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { allRoleOptions, roleOptions } from "@/data/skills"
import { preferencesSchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { CompanyStage, Preferences, SearchStatus } from "@/types/profile"

const toOptions = (xs: string[]) => xs.map((x) => ({ value: x, label: x }))

const stages = [
  { value: "early", label: "Early stage, Seed to Series A" },
  { value: "growth", label: "Growth stage, Series B to D" },
  { value: "late", label: "Late stage or pre-IPO" },
  { value: "listed", label: "Listed company" },
  { value: "gcc", label: "Global company’s India centre" },
]

export function PreferencesStep() {
  const data = useOnboardingStore((s) => s.preferences)
  const fn = useOnboardingStore((s) => s.employment.function)
  const update = useOnboardingStore((s) => s.update)
  const set = (patch: Partial<Preferences>) => update("preferences", patch)
  const { errors, onContinue } = useStepForm("preferences", preferencesSchema, data)

  // Roles for their function first, plus anything they already picked
  const roles = Array.from(new Set([...(fn ? roleOptions[fn] : allRoleOptions), ...data.roles]))

  return (
    <>
      <StepIntro step="preferences" title="What are you looking for?">
        <p>Recruiters only find you in searches that match this. You can change it any time.</p>
      </StepIntro>

      <div className="grid gap-10">
        <FieldGroup label="Where are you in your search?" error={errors.status}>
          <ChoiceCards
            type="single"
            aria-label="Where are you in your search?"
            value={data.status}
            onValueChange={(v) => set({ status: v as SearchStatus })}
            options={[
              { value: "active", label: "Actively looking", description: "You’d like to move in the next three months." },
              { value: "open", label: "Open to the right role", description: "Happy where you are, but would talk for something special." },
              { value: "exploring", label: "Just exploring", description: "Curious about the market. You’ll only appear for strong matches." },
            ]}
          />
        </FieldGroup>

        <FieldGroup label="Roles you’d consider" hint="Up to 3." error={errors.roles}>
          <ChoiceCards
            type="multiple"
            layout="chips"
            max={3}
            aria-label="Roles you’d consider"
            value={data.roles}
            onValueChange={(v) => set({ roles: v })}
            options={toOptions(roles)}
          />
        </FieldGroup>

        <div className="grid gap-4">
          <Field label="Where you’d work" hint="Up to 5. Any city or country, in India or abroad, or remote." error={errors.cities}>
            {(p) => <LocationPicker {...p} value={data.cities} onValueChange={(cities) => set({ cities })} />}
          </Field>
          <label className="flex items-start justify-between gap-4 rounded-card border border-hairline bg-surface px-4 py-3.5">
            <span>
              <span className="block text-[0.9375rem] font-medium">Open to relocating</span>
              <span className="mt-0.5 block text-sm text-fg-muted">Shows a badge on your card. Recruiters still search by the places above.</span>
            </span>
            <Switch
              checked={!!data.openToRelocate}
              onCheckedChange={(openToRelocate) => set({ openToRelocate })}
              aria-label="Open to relocating"
              className="mt-0.5"
            />
          </label>
        </div>

        <FieldGroup label="Kinds of company" hint="Pick all that appeal." error={errors.stages}>
          <ChoiceCards
            type="multiple"
            layout="chips"
            aria-label="Kinds of company"
            value={data.stages}
            onValueChange={(v) => set({ stages: v as CompanyStage[] })}
            options={stages}
          />
        </FieldGroup>
      </div>

      <StepFooter step="preferences" onContinue={() => onContinue()} />
    </>
  )
}
