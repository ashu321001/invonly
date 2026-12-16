"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "motion/react"
import { CheckIcon } from "lucide-react"
import { toast } from "sonner"
import { Wordmark } from "@/components/brand/wordmark"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { STEPS, stepFromPath, stepHref } from "@/lib/onboarding/steps"
import { useJoinHydrated, useJoinStore } from "@/lib/store/join"
import { useOnboardingHydrated, useOnboardingStore } from "@/lib/store/onboarding"
import { useAccountReady } from "@/lib/store/account"
import { cn } from "@/lib/utils"

export function OnboardingFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const accountReady = useAccountReady()
  const ready = useOnboardingHydrated() && accountReady
  const joinReady = useJoinHydrated()
  const answers = useJoinStore((s) => s.answers)
  const { completed, lastSavedAt, seedFromJoin, returnTo, setReturnTo } = useOnboardingStore()

  // Bring answers over from the join flow (discipline, cities), once
  React.useEffect(() => {
    if (ready && joinReady) seedFromJoin(answers)
  }, [ready, joinReady, answers, seedFromJoin])

  const index = stepFromPath(pathname)
  const current = STEPS[index]
  const firstOpen = STEPS.findIndex((s) => !completed.includes(s.id))
  const reachable = (i: number) => i <= (firstOpen === -1 ? STEPS.length - 1 : firstOpen) || completed.includes(STEPS[i].id)

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 page-x py-4">
          <Link href="/" className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
            <Wordmark />
          </Link>
          <div className="flex items-center gap-3">
            {ready && lastSavedAt && (
              <motion.p
                key={lastSavedAt}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="hidden items-center gap-1.5 text-sm text-ink-muted sm:flex"
                aria-live="polite"
              >
                <CheckIcon className="size-3.5 text-sage" /> Saved
              </motion.p>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toast(returnTo ? "Saved." : "Progress saved. Pick up where you left off any time.")
                setReturnTo(null)
                router.push(returnTo ?? "/")
              }}
            >
              {returnTo ? "Back to profile" : "Save and exit"}
            </Button>
          </div>
        </div>

        {/* Phone progress */}
        <div className="mx-auto grid w-full max-w-page gap-2.5 page-x pb-4 lg:hidden">
          <p className="text-sm text-ink-muted tabular-nums">
            Step {index + 1} of {STEPS.length} · <span className="text-ink">{current.title}</span>
          </p>
          <Progress value={((index + 1) / STEPS.length) * 100} aria-label="Onboarding progress" />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-page flex-1 page-x lg:grid-cols-[15rem_1fr] lg:gap-16">
        {/* Desktop step list */}
        <nav aria-label="Onboarding steps" className="hidden py-14 lg:block">
          <ol className="sticky top-10 grid gap-1">
            {STEPS.map((s, i) => {
              const done = completed.includes(s.id)
              const isCurrent = i === index
              const canGo = reachable(i)
              const inner = (
                <>
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums transition-colors",
                      done && !isCurrent && "border-lime bg-lime text-on-lime",
                      isCurrent && "border-oxblood text-oxblood",
                      !done && !isCurrent && "border-ink/20 text-ink-muted"
                    )}
                  >
                    {done && !isCurrent ? <CheckIcon className="size-3.5" strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span className={cn(isCurrent ? "font-medium text-ink" : done ? "text-ink-soft" : "text-ink-muted")}>
                    {s.title}
                  </span>
                </>
              )
              return (
                <li key={s.id}>
                  {canGo && !isCurrent ? (
                    <Link
                      href={stepHref(s.id)}
                      className="flex items-center gap-3 rounded-input px-2 py-2 text-[0.9375rem] outline-none hover:bg-bone/60 focus-visible:ring-3 focus-visible:ring-ring/20"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <span
                      aria-current={isCurrent ? "step" : undefined}
                      className="flex items-center gap-3 px-2 py-2 text-[0.9375rem]"
                    >
                      {inner}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <main className="w-full max-w-[38rem] py-8 md:py-14" data-step-form>
          {ready ? (
            children
          ) : (
            <div className="grid gap-4" aria-busy="true" aria-label="Loading your progress">
              <Skeleton className="h-10 w-3/4 bg-bone" />
              <Skeleton className="h-5 w-full bg-bone" />
              <Skeleton className="mt-8 h-12 w-full bg-bone" />
              <Skeleton className="h-12 w-full bg-bone" />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
