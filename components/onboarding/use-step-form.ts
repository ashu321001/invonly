"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import type { z } from "zod"
import { issuesToErrors } from "@/lib/schemas/onboarding"
import { nextStep, stepHref, type StepId } from "@/lib/onboarding/steps"
import { useOnboardingStore } from "@/lib/store/onboarding"

/**
 * Validation for one onboarding screen. Errors stay hidden until the person
 * tries to continue; after that they update live as fields are fixed.
 */
export function useStepForm<S extends z.ZodType>(step: StepId, schema: S, data: unknown) {
  const router = useRouter()
  const complete = useOnboardingStore((s) => s.complete)
  const [attempted, setAttempted] = React.useState(false)

  const result = schema.safeParse(data)
  const errors: Record<string, string> = attempted && !result.success ? issuesToErrors(result.error) : {}

  function onContinue(after?: () => void) {
    setAttempted(true)
    if (!result.success) {
      // Move focus to the first problem once errors have rendered
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(
          "[data-step-form] [aria-invalid='true'], [data-step-form] [data-invalid] button"
        )
        el?.focus()
        el?.scrollIntoView({ block: "center", behavior: "smooth" })
      })
      return
    }
    complete(step)
    if (after) return after()
    const next = nextStep(step)
    if (next) router.push(stepHref(next))
  }

  return { errors, onContinue, valid: result.success }
}
