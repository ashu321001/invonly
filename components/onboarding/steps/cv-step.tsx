"use client"

import * as React from "react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, FileTextIcon, Loader2Icon } from "lucide-react"
import { FileDrop } from "@/components/onboarding/file-drop"
import { StepFooter, StepIntro } from "@/components/onboarding/step-parts"
import { Button } from "@/components/ui/button"
import { sampleCv } from "@/data/sample-cv"
import { EASE } from "@/lib/motion"
import { stepHref } from "@/lib/onboarding/steps"
import { useJoinStore } from "@/lib/store/join"
import { useEmbedded } from "@/components/onboarding/embedded"
import { syncProfile } from "@/lib/leads/sync"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useAccountStore } from "@/lib/store/account"
import { uploadCv } from "@/app/_actions/cv"
import type { CvExtract } from "@/lib/server/ai"
import type { JobFunction } from "@/types/profile"

/** Turn what Claude read from the CV into onboarding answers, leaving unknowns blank. */
function fromExtract(x: CvExtract) {
  const opt = <T,>(v: T | "" | 0) => (v === "" || v === 0 ? undefined : (v as T))
  return {
    employment: {
      company: opt(x.currentCompany),
      title: opt(x.currentTitle),
      function: x.function === "other" ? undefined : (x.function as JobFunction),
      startedOn: x.startedMonth && x.startedYear ? { month: x.startedMonth, year: x.startedYear } : undefined,
      totalYears: x.totalYears,
    },
    education: {
      degree: opt(x.degree),
      college: opt(x.college),
      gradYear: opt(x.gradYear),
      skills: x.skills.slice(0, 10),
    },
  }
}

const READING_STEPS = ["Reading your CV", "Finding your roles and dates", "Picking out your skills"]

export function CvStep() {
  const router = useRouter()
  const firstName = useJoinStore((s) => s.account?.name.split(" ")[0])
  const { cv, cvSkipped, employment, education, setCv, skipCv, prefill, complete, returnTo, setReturnTo } = useOnboardingStore()
  const embedded = useEmbedded()
  const [reading, setReading] = React.useState<number | null>(null)
  const [error, setError] = React.useState<string>()
  const live = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)

  async function onFile(file: File) {
    setError(undefined)
    if (live) {
      // Real upload: stored privately, then read by Claude Haiku
      setReading(0)
      const ticker = setInterval(() => setReading((r) => (r === null ? r : Math.min(r + 1, READING_STEPS.length - 1))), 1500)
      const form = new FormData()
      form.set("file", file)
      const res = await uploadCv(form).catch(() => null)
      clearInterval(ticker)
      setReading(null)
      if (!res) return setError("The upload didn’t go through. Files must be under 4 MB.")
      if (!res.ok) return setError(res.error)
      setCv({ name: file.name, size: file.size, uploadedAt: new Date().toISOString() })
      if (res.live && res.extract) prefill(fromExtract(res.extract))
      else if (res.live) toast("CV saved. We couldn’t read it automatically, so please fill in the next screens.")
      return
    }
    // Phase 1: no backend, so we simulate reading and use a sample profile
    for (let i = 0; i < READING_STEPS.length; i++) {
      setReading(i)
      await new Promise((r) => setTimeout(r, 850))
    }
    setReading(null)
    setCv({ name: file.name, size: file.size, uploadedAt: new Date().toISOString() })
    prefill(sampleCv)
  }

  function onContinue() {
    if (!cv && !cvSkipped) {
      setError("Upload your CV, or choose to skip this step.")
      return
    }
    complete("cv")
    syncProfile("cv")
    if (embedded) {
      toast("Saved.")
      return embedded.onDone()
    }
    if (returnTo) {
      setReturnTo(null)
      return router.push(returnTo)
    }
    router.push(stepHref("employment"))
  }

  const found = [
    employment.title && employment.company && `${employment.title} at ${employment.company}`,
    employment.totalYears && `${employment.totalYears} years’ experience`,
    education.college && `${education.degree ?? "Degree"}, ${education.college}${education.gradYear ? `, ${education.gradYear}` : ""}`,
    education.skills.length > 0 && `${education.skills.length} skills`,
  ].filter(Boolean) as string[]

  return (
    <>
      <StepIntro step="cv" title={firstName ? `Hi ${firstName}. Start with your CV.` : "Start with your CV."}>
        <p>
          We’ll read it and fill in the next few screens for you. You can check and change
          everything. Your CV is shared only with verified recruiters who unlock you.
        </p>
      </StepIntro>

      <AnimatePresence mode="wait" initial={false}>
        {reading !== null ? (
          <motion.div
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-card border border-line bg-paper px-6 py-8"
            role="status"
            aria-live="polite"
          >
            <ul className="grid gap-4">
              {READING_STEPS.map((label, i) => (
                <li key={label} className="flex items-center gap-3 text-[0.9375rem]">
                  {i < reading ? (
                    <CheckIcon className="size-4 text-sage" />
                  ) : i === reading ? (
                    <Loader2Icon className="size-4 animate-spin text-ink" />
                  ) : (
                    <span className="size-4" />
                  )}
                  <span className={i <= reading ? "text-ink" : "text-ink-muted"}>{label}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : cv ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
            exit={{ opacity: 0 }}
            className="grid gap-6"
          >
            <div className="flex items-center gap-4 rounded-card border border-line bg-paper p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-input bg-bone">
                <FileTextIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{cv.name}</p>
                <p className="text-sm text-ink-muted">{Math.max(1, Math.round(cv.size / 1024))} KB · uploaded</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setCv(null)}>
                Replace
              </Button>
            </div>
            {found.length > 0 && (
              <div className="rounded-card bg-bone/60 p-6">
                <p className="font-display text-h3">Here’s what we found</p>
                <ul className="mt-4 grid gap-2.5">
                  {found.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-ink-soft">
                      <CheckIcon className="mt-1 size-4 shrink-0 text-sage" /> {f}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-ink-muted">We’ve filled these in. Check them on the next screens.</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <FileDrop onFile={onFile} error={error} onError={setError} />
            {cvSkipped && (
              <p className="mt-4 text-sm text-ink-muted">
                You chose to skip this. You can still upload one now, or carry on.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <StepFooter
        step="cv"
        onContinue={onContinue}
        pending={reading !== null}
        extra={
          !cv && reading === null ? (
            <Button
              variant="ghost"
              onClick={() => {
                skipCv()
                complete("cv")
                syncProfile("cv")
                router.push(stepHref("employment"))
              }}
            >
              Skip
            </Button>
          ) : null
        }
      />
    </>
  )
}
