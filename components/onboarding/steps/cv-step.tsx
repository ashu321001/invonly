"use client"

import * as React from "react"
import { z } from "zod"
import { CvUploader } from "@/components/onboarding/cv-uploader"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { useStepForm } from "@/components/onboarding/use-step-form"
import { useOnboardingStore } from "@/lib/store/onboarding"

const cvSchema = z.object({ cv: z.object({ name: z.string() }, { error: "Upload your CV first." }) })

/** Optional section: add or replace the CV. */
export function CvStep() {
  const cv = useOnboardingStore((s) => s.cv)
  const { errors, onContinue } = useStepForm("cv", cvSchema, { cv: cv ?? undefined })

  return (
    <>
      <StepIntro step="cv" title="Add your CV.">
        <p>
          Recruiters who unlock you can download it, and profiles with a CV are reviewed faster. It’s never shown
          before an unlock.
        </p>
      </StepIntro>

      <div className="grid gap-3" data-invalid={errors.cv ? true : undefined}>
        <CvUploader />
        {errors.cv && <p className="text-sm text-destructive">{errors.cv}</p>}
      </div>

      <StepFooter step="cv" onContinue={() => onContinue()} continueLabel="Save" />
    </>
  )
}
