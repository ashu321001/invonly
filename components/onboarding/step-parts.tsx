"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, Loader2Icon } from "lucide-react"
import { Eyebrow } from "@/components/brand/eyebrow"
import { Button } from "@/components/ui/button"
import { isCoreStep, prevStep, stepHref, STEPS, type StepId } from "@/lib/onboarding/steps"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useEmbedded } from "./embedded"

/** Heading block at the top of each onboarding screen. */
export function StepIntro({
  step,
  title,
  children,
}: {
  step: StepId
  title: React.ReactNode
  children?: React.ReactNode
}) {
  const index = STEPS.findIndex((s) => s.id === step)
  const embedded = useEmbedded()
  if (embedded) {
    return (
      <header className="mb-8">
        <h2 className="font-display text-h2">{title}</h2>
        {children && <div className="mt-2 text-[0.9375rem] leading-relaxed text-fg-soft">{children}</div>}
      </header>
    )
  }
  return (
    <header className="mb-10">
      <Eyebrow className={isCoreStep(step) ? "hidden lg:flex" : undefined} tone={isCoreStep(step) ? undefined : "accent"}>
        {isCoreStep(step) ? `Step ${index + 1} of ${STEPS.length + 1}` : "Optional · makes your profile stronger"}
      </Eyebrow>
      <h1 className="font-display text-h1 lg:mt-4">{title}</h1>
      {children && <div className="mt-4 text-lede text-ink-soft">{children}</div>}
    </header>
  )
}

/** Back / Continue bar. Sticks to the bottom of the screen on phones. */
export function StepFooter({
  step,
  onContinue,
  continueLabel = "Continue",
  variant = "default",
  pending = false,
  extra,
}: {
  step: StepId
  onContinue: () => void
  continueLabel?: string
  variant?: "default" | "accent"
  pending?: boolean
  extra?: React.ReactNode
}) {
  const router = useRouter()
  const embedded = useEmbedded()
  const returnTo = useOnboardingStore((s) => s.returnTo)
  const setReturnTo = useOnboardingStore((s) => s.setReturnTo)
  const prev = prevStep(step)
  // Editing one section from the member profile
  const label = returnTo ? "Save changes" : !isCoreStep(step) && continueLabel === "Continue" ? "Save" : continueLabel
  const tone = returnTo ? "default" : variant
  if (embedded) {
    return (
      <div className="sticky bottom-0 z-20 -mx-6 mt-10 flex items-center justify-end gap-2 border-t border-hairline bg-elevated/95 px-6 py-4 backdrop-blur-md">
        <Button variant="ghost" onClick={embedded.onCancel}>
          Cancel
        </Button>
        <Button onClick={onContinue} disabled={pending} className="min-w-32">
          {pending ? <Loader2Icon className="animate-spin" /> : null}
          Save changes
        </Button>
      </div>
    )
  }
  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-12 border-t border-line bg-ivory/90 px-5 py-4 backdrop-blur-md md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
      <div className="flex items-center justify-between gap-3">
        {returnTo ? (
          <Button
            variant="ghost"
            onClick={() => {
              setReturnTo(null)
              router.push(returnTo)
            }}
          >
            Cancel
          </Button>
        ) : prev ? (
          <Button variant="ghost" onClick={() => router.push(stepHref(prev))}>
            <ArrowLeftIcon /> Back
          </Button>
        ) : !isCoreStep(step) ? (
          <Button variant="ghost" onClick={() => (window.history.length > 1 ? router.back() : router.push("/review"))}>
            Cancel
          </Button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {extra}
          <Button variant={tone} size="lg" onClick={onContinue} disabled={pending} className="min-w-36">
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {label}
            {!pending && isCoreStep(step) && <ArrowRightIcon />}
          </Button>
        </div>
      </div>
    </div>
  )
}

/** A quiet divider with a small heading, for longer screens. */
export function StepSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-8 border-t border-line pt-10 first:border-0 first:pt-0">
      <h2 className="font-display text-h3">{title}</h2>
      {children}
    </section>
  )
}
