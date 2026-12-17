"use client"

import * as React from "react"
import { toast } from "sonner"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, FileTextIcon, Loader2Icon } from "lucide-react"
import { FileDrop } from "@/components/onboarding/file-drop"
import { Button } from "@/components/ui/button"
import { sampleCv } from "@/data/sample-cv"
import { EASE } from "@/lib/motion"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useAccountStore } from "@/lib/store/account"
import { uploadCv } from "@/app/_actions/cv"
import type { CvExtract } from "@/lib/server/ai"
import type { JobFunction } from "@/types/profile"

/** Turn what was read from the CV into onboarding answers, leaving unknowns blank. */
function fromExtract(x: CvExtract) {
  const opt = <T,>(v: T | "" | 0) => (v === "" || v === 0 ? undefined : (v as T))
  return {
    employment: {
      company: opt(x.currentCompany),
      title: opt(x.currentTitle),
      function: x.function as JobFunction,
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

const READING_STEPS = ["Uploading your CV", "Saving it privately", "Nearly done"]

/**
 * Upload a CV: stored privately, and read automatically when AI is on.
 * `compact` is the small version used at the top of "Your work".
 */
export function CvUploader({ compact = false, onUploaded }: { compact?: boolean; onUploaded?: () => void }) {
  const { cv, setCv, prefill } = useOnboardingStore()
  const [reading, setReading] = React.useState<number | null>(null)
  const [error, setError] = React.useState<string>()
  const [open, setOpen] = React.useState(!compact)
  const live = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)

  async function onFile(file: File) {
    setError(undefined)
    if (live) {
      setReading(0)
      const ticker = setInterval(() => setReading((r) => (r === null ? r : Math.min(r + 1, READING_STEPS.length - 1))), 1200)
      const form = new FormData()
      form.set("file", file)
      const res = await uploadCv(form).catch(() => null)
      clearInterval(ticker)
      setReading(null)
      if (!res) return setError("The upload didn’t go through. Files must be under 4 MB.")
      if (!res.ok) return setError(res.error)
      setCv({ name: file.name, size: file.size, uploadedAt: new Date().toISOString() })
      if (res.live && res.extract) {
        prefill(fromExtract(res.extract))
        toast("CV saved. We’ve filled in what we could; please check it.")
      } else toast("CV saved.")
      onUploaded?.()
      return
    }
    // Demo: simulate the upload and use a sample profile
    for (let i = 0; i < READING_STEPS.length; i++) {
      setReading(i)
      await new Promise((r) => setTimeout(r, 600))
    }
    setReading(null)
    setCv({ name: file.name, size: file.size, uploadedAt: new Date().toISOString() })
    prefill(sampleCv)
    onUploaded?.()
  }

  if (reading !== null) {
    return (
      <div className="rounded-card border border-line bg-paper px-5 py-5" role="status" aria-live="polite">
        <ul className="grid gap-3">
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
      </div>
    )
  }

  if (cv) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
        className="flex items-center gap-4 rounded-card border border-line bg-paper p-4"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-bone">
          <FileTextIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{cv.name}</p>
          <p className="text-sm text-ink-muted">
            {Math.max(1, Math.round(cv.size / 1024))} KB · saved privately
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setCv(null)}>
          Replace
        </Button>
      </motion.div>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-4 rounded-card border border-dashed border-ink/25 bg-paper/50 p-4 text-left transition-colors hover:border-ink/40 hover:bg-paper"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-bone">
          <FileTextIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Add your CV</span>
          <span className="block text-sm text-ink-muted">Optional. PDF or Word, shared only with recruiters who unlock you.</span>
        </span>
        <span className="text-sm font-medium text-lime">Upload</span>
      </button>
    )
  }

  return (
    <AnimatePresence initial={false}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <FileDrop onFile={onFile} error={error} onError={setError} />
      </motion.div>
    </AnimatePresence>
  )
}
