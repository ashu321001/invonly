"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { LocationPicker } from "@/components/onboarding/location-picker"
import { PayInput } from "@/components/onboarding/pay-input"
import { TagPicker } from "@/components/onboarding/tag-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { draftJobFromText, jobAiAvailable, saveJob } from "@/app/_actions/jobs"
import { skills as skillOptions } from "@/data/skills"
import { confidentialName } from "@/lib/jobs"
import { functionOptions, stageLabels } from "@/lib/format-labels"
import { jobInputSchema } from "@/lib/schemas/job"
import { useRecruiterStore } from "@/lib/store/recruiter"
import type { Job, JobInput } from "@/types/job"
import type { CompanyStage } from "@/types/profile"

type Draft = Omit<JobInput, "payMin" | "payMax"> & { payMin?: number; payMax?: number }

const blank: Draft = {
  title: "",
  function: "engineering",
  experienceMin: 3,
  experienceMax: 8,
  locations: [],
  workMode: "hybrid",
  jobType: "full_time",
  description: "",
  skills: [],
  confidential: false,
}

function fromJob(job: Job, admin: boolean): Draft {
  return {
    title: job.title,
    function: job.function,
    experienceMin: job.experience.min,
    experienceMax: job.experience.max,
    locations: job.locations,
    workMode: job.workMode,
    payMin: job.pay.min,
    payMax: job.pay.max,
    jobType: job.jobType,
    description: job.description,
    skills: job.skills,
    confidential: job.confidential,
    ...(admin
      ? { companyName: job.companyName, companyDomain: job.companyDomain ?? "", companyStage: job.company.stage, companySector: job.company.sector ?? "" }
      : {}),
  }
}

/** Post or edit a job: one screen, live as soon as it's saved */
export function JobForm({ job, admin }: { job?: Job; admin: boolean }) {
  const router = useRouter()
  const company = useRecruiterStore((s) => s.company)
  const [d, setD] = React.useState<Draft>(() => (job ? fromJob(job, admin) : blank))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))

  // AI autofill: shown only when the server has a working AI key
  const [ai, setAi] = React.useState(false)
  const [paste, setPaste] = React.useState("")
  const [drafting, setDrafting] = React.useState(false)
  React.useEffect(() => {
    if (job) return
    let live = true
    jobAiAvailable().then((on) => live && setAi(on), () => {})
    return () => {
      live = false
    }
  }, [job])

  async function autofill() {
    if (drafting) return
    setDrafting(true)
    const res = await draftJobFromText(paste).catch(() => null)
    setDrafting(false)
    if (!res) return toast("Something went wrong. Please fill the form in yourself.")
    if (!res.ok) return toast(res.error)
    const x = res.draft
    const min = Math.max(0, Math.min(40, x.experienceMin))
    set({
      title: x.title.slice(0, 90),
      function: x.function,
      experienceMin: min,
      experienceMax: Math.max(min, Math.min(40, x.experienceMax)),
      workMode: x.workMode,
      locations: x.workMode === "remote" && !x.locations.length ? ["Remote (India)"] : x.locations,
      jobType: x.jobType,
      description: x.description.slice(0, 6000),
      skills: x.skills,
      ...(x.payMinLakhs ? { payMin: x.payMinLakhs } : {}),
      ...(x.payMaxLakhs ? { payMax: x.payMaxLakhs } : {}),
    })
    setErrors({})
    toast(x.payMinLakhs ? "Filled in. Check everything before posting." : "Filled in. Add the pay range, then check everything.")
  }

  const stage = (admin ? d.companyStage : company?.stage) as CompanyStage | undefined
  const sector = admin ? d.companySector : company?.sector
  const hiddenAs = confidentialName({ stage, sector })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    const input = { ...d, payMin: d.payMin ?? 0, payMax: d.payMax ?? 0 }
    const parsed = jobInputSchema.safeParse(input)
    const errs: Record<string, string> = {}
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message
    if (admin && !d.companyName?.trim()) errs.companyName = "Add the company’s name."
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast("Please check the highlighted fields.")
      document.querySelector("[aria-invalid=true], [data-invalid=true]")?.scrollIntoView({ block: "center", behavior: "smooth" })
      return
    }
    setBusy(true)
    const res = await saveJob(parsed.data as JobInput, job?.id)
    setBusy(false)
    if (!res.ok) return toast(res.error)
    toast(job ? "Job updated." : "Your job is live.")
    router.push(`/r/jobs/${res.id}${job ? "" : "?new=1"}`)
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-2xl gap-9">
      {ai && !job && (
        <section className="grid gap-3 rounded-2xl border border-line bg-paper p-5" aria-label="Fill in from a job description">
          <p className="text-sm font-semibold">Have a job description already?</p>
          <p className="text-sm text-fg-muted">Paste it here and we’ll fill in the form. You can change anything before posting.</p>
          <Textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={5} maxLength={12000} placeholder="Paste the full job description" aria-label="Job description to fill in from" />
          <div>
            <Button type="button" variant="outline" onClick={autofill} disabled={drafting || paste.trim().length < 80}>
              {drafting ? "Reading…" : "Fill in the form"}
            </Button>
          </div>
        </section>
      )}
      {admin && (
        <section className="grid gap-5 rounded-2xl border border-lime/25 bg-lime/[0.03] p-5" aria-label="Company (InvOnly team)">
          <p className="text-sm font-semibold text-lime">InvOnly team · post for a company</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Company name" error={errors.companyName}>
              {(p) => <Input {...p} value={d.companyName ?? ""} onChange={(e) => set({ companyName: e.target.value })} placeholder="e.g. Razorpay" />}
            </Field>
            <Field label="Website domain" optional>
              {(p) => <Input {...p} value={d.companyDomain ?? ""} onChange={(e) => set({ companyDomain: e.target.value })} placeholder="razorpay.com" />}
            </Field>
            <Field label="Stage" optional>
              {(p) => (
                <Select value={d.companyStage ?? ""} onValueChange={(v) => set({ companyStage: v as CompanyStage })}>
                  <SelectTrigger id={p.id}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(stageLabels) as CompanyStage[]).map((s) => (
                      <SelectItem key={s} value={s}>
                        {stageLabels[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Field>
            <Field label="Sector" optional>
              {(p) => <Input {...p} value={d.companySector ?? ""} onChange={(e) => set({ companySector: e.target.value })} placeholder="e.g. Fintech" />}
            </Field>
          </div>
        </section>
      )}

      <Field label="Job title" error={errors.title}>
        {(p) => <Input {...p} value={d.title} maxLength={90} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Senior Backend Engineer, Payments" />}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Field" error={errors.function}>
          {(p) => (
            <Select value={d.function} onValueChange={(v) => set({ function: v as Draft["function"] })}>
              <SelectTrigger id={p.id} aria-invalid={p["aria-invalid"]}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {functionOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>
        <Field label="Job type">
          {(p) => (
            <Select value={d.jobType} onValueChange={(v) => set({ jobType: v as Draft["jobType"] })}>
              <SelectTrigger id={p.id}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full_time">Full-time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
              </SelectContent>
            </Select>
          )}
        </Field>
      </div>

      <FieldGroup label="Experience (years)" error={errors.experienceMax}>
        <div className="flex items-center gap-3">
          <Input
            aria-label="Least years"
            inputMode="numeric"
            className="w-24"
            value={String(d.experienceMin)}
            onChange={(e) => set({ experienceMin: Math.min(40, Number(e.target.value.replace(/\D/g, "")) || 0) })}
          />
          <span className="text-fg-muted">to</span>
          <Input
            aria-label="Most years"
            inputMode="numeric"
            className="w-24"
            value={String(d.experienceMax)}
            onChange={(e) => set({ experienceMax: Math.min(40, Number(e.target.value.replace(/\D/g, "")) || 0) })}
          />
          <span className="text-fg-muted">years</span>
        </div>
      </FieldGroup>

      <FieldGroup label="Where" error={errors.locations}>
        <ChoiceCards
          type="single"
          layout="chips"
          aria-label="Work mode"
          value={d.workMode}
          onValueChange={(v) => v && set({ workMode: v as Draft["workMode"] })}
          options={[
            { value: "onsite", label: "On-site" },
            { value: "hybrid", label: "Hybrid" },
            { value: "remote", label: "Remote" },
          ]}
        />
        <LocationPicker max={8} value={d.locations} onValueChange={(locations) => set({ locations })} aria-invalid={errors.locations ? true : undefined} />
        {d.workMode === "remote" && <p className="text-sm text-fg-muted">Optional for remote roles: add a country or city if people must live there.</p>}
      </FieldGroup>

      <FieldGroup label="Fixed pay a year (₹ lakhs)" hint="Required. Jobs with a real range get far more serious applicants." error={errors.payMin ?? errors.payMax}>
        <div className="grid gap-4 sm:grid-cols-2">
          <PayInput aria-label="Lowest fixed pay" value={d.payMin} onValueChange={(payMin) => set({ payMin })} placeholder="30" />
          <PayInput aria-label="Highest fixed pay" value={d.payMax} onValueChange={(payMax) => set({ payMax })} placeholder="45" />
        </div>
      </FieldGroup>

      <Field
        label="About the role"
        hint="What they’ll own, the team, must-haves, and how you interview. Plain text; line breaks are kept."
        error={errors.description}
      >
        {(p) => (
          <Textarea
            {...p}
            rows={10}
            maxLength={8000}
            value={d.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder={"You’ll own…\n\nYou’ll work with…\n\nYou have…\n\nHow we hire: …"}
          />
        )}
      </Field>

      <Field label="Key skills" hint="Up to 12. Used to match people." optional error={errors.skills}>
        {(p) => <TagPicker {...p} value={d.skills} onValueChange={(skills) => set({ skills })} options={skillOptions} max={12} placeholder="Type a skill" itemLabel="skill" />}
      </Field>

      <label className="flex items-start justify-between gap-4 rounded-card border border-hairline bg-surface px-4 py-3.5">
        <span>
          <span className="block text-[0.9375rem] font-medium">Hide the company name</span>
          <span className="mt-0.5 block text-sm text-fg-muted">
            Shown as “{hiddenAs}” until you contact someone. Applicants still see the pay and role.
          </span>
        </span>
        <Switch checked={d.confidential} onCheckedChange={(confidential) => set({ confidential })} aria-label="Hide the company name" />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Saving…" : job ? "Save changes" : "Post job"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        {!job && <p className="w-full text-sm text-fg-muted">Free during early access. Live for 30 days; renew any time.</p>}
      </div>
    </form>
  )
}
