"use client"

import { PlusIcon, XIcon } from "lucide-react"
import { Field } from "@/components/onboarding/field"
import { StepFooter, StepIntro, StepSection } from "@/components/onboarding/step-parts"
import { SuggestInput } from "@/components/onboarding/suggest-input"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { colleges, degrees, gradYears, proofKinds } from "@/data/education"
import { skills } from "@/data/skills"
import { educationSchema } from "@/lib/schemas/onboarding"
import { useOnboardingStore } from "@/lib/store/onboarding"
import type { Education, ProofLink } from "@/types/profile"

const MAX_SKILLS = 10
const MAX_PROOF = 3

export function EducationStep() {
  const data = useOnboardingStore((s) => s.education)
  const update = useOnboardingStore((s) => s.update)
  const set = (patch: Partial<Education>) => update("education", patch)
  const { errors, onContinue } = useStepForm("education", educationSchema, data)

  const setProof = (i: number, patch: Partial<ProofLink>) =>
    set({ proof: data.proof.map((p, j) => (j === i ? { ...p, ...patch } : p)) })

  return (
    <>
      <StepIntro step="education" title="Education, skills and your work.">
        <p>Reviewers look closely at this. Proof of work counts for more than titles.</p>
      </StepIntro>

      <div className="grid gap-10">
        <StepSection title="Education">
          <Field label="Highest degree" error={errors.degree}>
            {(p) => (
              <Select value={data.degree} onValueChange={(degree) => set({ degree })}>
                <SelectTrigger id={p.id} aria-describedby={p["aria-describedby"]} aria-invalid={p["aria-invalid"]}>
                  <SelectValue placeholder="Choose one" />
                </SelectTrigger>
                <SelectContent>
                  {degrees.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </Field>
          <div className="grid gap-6 sm:grid-cols-[1fr_10rem] sm:gap-4">
            <Field label="College" error={errors.college}>
              {(p) => (
                <SuggestInput
                  {...p}
                  value={data.college}
                  onValueChange={(college) => set({ college })}
                  options={colleges}
                  placeholder="Start typing"
                />
              )}
            </Field>
            <Field label="Graduated" error={errors.gradYear}>
              {(p) => (
                <Select value={data.gradYear ? String(data.gradYear) : undefined} onValueChange={(v) => set({ gradYear: Number(v) })}>
                  <SelectTrigger id={p.id} aria-describedby={p["aria-describedby"]} aria-invalid={p["aria-invalid"]}>
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {gradYears.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Field>
          </div>
        </StepSection>

        <StepSection title="Skills">
          <Field
            label={
              <span className="flex w-full justify-between">
                <span>Your strongest skills</span>
                <span className="font-normal text-ink-muted tabular-nums">
                  {data.skills.length} of {MAX_SKILLS}
                </span>
              </span>
            }
            error={errors.skills}
            hint="At least 3. Type to search, press Enter to add your own."
          >
            {(p) => (
              <TagPicker
                {...p}
                value={data.skills}
                onValueChange={(s) => set({ skills: s })}
                options={skills}
                max={MAX_SKILLS}
                itemLabel="skill"
                placeholder="e.g. Kafka, Product strategy"
              />
            )}
          </Field>
        </StepSection>

        <StepSection title="Proof of work">
          <p className="-mt-4 leading-relaxed text-ink-soft">
            Optional, but it helps. A GitHub profile, something you shipped, a write-up or a talk.
          </p>
          {data.proof.map((link, i) => (
            <div
              key={i}
              className="grid grid-cols-[1fr_auto] gap-3 rounded-card border border-line bg-paper/60 p-4 sm:grid-cols-[11rem_1fr_auto] sm:items-start"
            >
              <Select value={link.kind} onValueChange={(kind) => setProof(i, { kind })}>
                <SelectTrigger aria-label={`Link ${i + 1} type`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {proofKinds.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="col-span-2 row-start-2 grid gap-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                <Input
                  type="url"
                  inputMode="url"
                  aria-label={`Link ${i + 1} address`}
                  placeholder="https://"
                  value={link.url}
                  onChange={(e) => setProof(i, { url: e.target.value })}
                  aria-invalid={errors[`proof.${i}.url`] ? true : undefined}
                />
                {errors[`proof.${i}.url`] && <p className="text-sm text-destructive">{errors[`proof.${i}.url`]}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove link ${i + 1}`}
                onClick={() => set({ proof: data.proof.filter((_, j) => j !== i) })}
                className="sm:col-start-3 sm:row-start-1"
              >
                <XIcon />
              </Button>
            </div>
          ))}
          {data.proof.length < MAX_PROOF && (
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => set({ proof: [...data.proof, { kind: data.proof.length ? "Something I shipped" : "GitHub", url: "" }] })}
            >
              <PlusIcon /> Add a link
            </Button>
          )}
        </StepSection>
      </div>

      <StepFooter step="education" onContinue={() => onContinue()} />
    </>
  )
}
