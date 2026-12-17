"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import type { z } from "zod"
import { issuesToErrors } from "@/lib/schemas/onboarding"
import { isCoreStep, nextStep, stepHref, type StepId } from "@/lib/onboarding/steps"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { syncProfile } from "@/lib/leads/sync"
import { useEmbedded } from "./embedded"

/**
 * Validation for one onboarding screen. Errors stay hidden until the person
 * tries to continue; after that they update live as fields are fixed.
 */
export function useStepForm<S extends z.ZodType>(step: StepId, schema: S, data: unknown) {
  const router = useRouter()
  const complete = useOnboardingStore((s) => s.complete)
  const returnTo = useOnboardingStore((s) => s.returnTo)
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  const [attempted, setAttempted] = React.useState(false)
  const embedded = useEmbedded()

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
    syncProfile(step)
    if (embedded) {
      toast("Saved.")
      return embedded.onDone()
    }
    if (returnTo) {
      // Editing one section from the member profile: save and go back
      setReturnTo(null)
      toast("Saved.")
      return router.push(returnTo)
    }
    if (after) return after()
    const next = nextStep(step)
    if (next) return router.push(stepHref(next))
    if (!isCoreStep(step)) {
      // An optional section: go back to where they came from
      toast("Saved.")
      if (window.history.length > 1) router.back()
      else router.push("/review")
    }
  }

  return { errors, onContinue, valid: result.success }
}
