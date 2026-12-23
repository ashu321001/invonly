"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeftIcon, ArrowRightIcon, BuildingIcon, CheckIcon, MailIcon, ShieldCheckIcon } from "lucide-react"
import { ChoiceCards } from "@/components/brand/choice-card"
import { Field, FieldGroup } from "@/components/onboarding/field"
import { showPreviewControls } from "@/components/review/preview-controls"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EASE } from "@/lib/motion"
import { DEMO_OTP, isPersonalDomain, RESEND_SECONDS } from "@/lib/review"
import { companyForDomain, useRecruiterHydrated, useRecruiterStore } from "@/lib/store/recruiter"
import { useNow } from "@/lib/use-now"
import type { CompanyStage, JobFunction } from "@/types/profile"
import { functionOptions } from "@/lib/format-labels"
import type { Company } from "@/types/recruiter"
import { recordRecruiterLead } from "@/app/_actions/leads"
import { newLeadId, quietly, readSource } from "@/lib/leads/client"
import { confirmRecruiterCode, requestRecruiterCode } from "@/app/_actions/account"
import { Turnstile, turnstileOn } from "@/components/auth/turnstile"
import { clearLocalData } from "@/lib/account/apply"

const SECTORS = [
  "Fintech", "SaaS", "Commerce", "Consumer", "Healthtech", "Edtech", "Mobility", "Insurtech", "Developer tools",
  "Gaming", "Media", "Logistics", "AI", "Services", "Other",
]
const VOLUMES = ["1–2 hires", "3–5 hires", "6–15 hires", "16+ hires"]
const SIZES = ["1–50 people", "51–200 people", "201–1,000 people", "1,001–5,000 people", "5,000+ people"]
const stageOptions: { value: CompanyStage; label: string; description?: string }[] = [
  { value: "early", label: "Early stage", description: "Seed to Series A" },
  { value: "growth", label: "Growth stage", description: "Series B to D" },
  { value: "late", label: "Late stage or pre-IPO" },
  { value: "listed", label: "Listed company" },
  { value: "gcc", label: "Global company’s India centre" },
]
const hireOptions: { value: JobFunction; label: string }[] = functionOptions.filter((o) => o.value !== "other")

type Step = "email" | "code" | "company" | "you"
const ORDER: Step[] = ["email", "code", "company", "you"]

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.3, ease: EASE },
}

export function RecruiterSignUp() {
  const router = useRouter()
  const ready = useRecruiterHydrated()
  const signUp = useRecruiterStore((s) => s.signUp)
  const existing = useRecruiterStore((s) => s.account)
  const now = useNow(1000)

  const [step, setStep] = React.useState<Step>("email")
  const [email, setEmail] = React.useState("")
  const [code, setCode] = React.useState("")
  const [sentAt, setSentAt] = React.useState(0)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [pending, setPending] = React.useState(false)
  const [live, setLive] = React.useState(false)
  const [human, setHuman] = React.useState("")
  const [known, setKnown] = React.useState<Company | undefined>()
  const [company, setCompany] = React.useState({ name: "", website: "", sector: "", stage: "" as CompanyStage | "", size: "", registration: "" })
  const [you, setYou] = React.useState({ name: "", title: "", hiresFor: [] as JobFunction[], volume: "", agree: false })

  const domain = email.trim().toLowerCase().split("@")[1] ?? ""
  const index = ORDER.indexOf(step)
  const left = now && sentAt ? Math.max(0, RESEND_SECONDS - Math.floor((now.getTime() - sentAt) / 1000)) : 0

  if (ready && existing) {
    return (
      <div className="grid gap-4">
        <h1 className="font-display text-h1">You’ve already signed up.</h1>
        <p className="text-fg-soft">
          {existing.name} at {useRecruiterStore.getState().company?.name}.
        </p>
        <Button asChild className="w-fit">
          <Link href="/r/search">
            Go to search <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    )
  }

  async function sendCode() {
    const value = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setErrors({ email: "Enter your full work email." })
    if (isPersonalDomain(domain)) return setErrors({ email: "That’s a personal address. Use your company email, so we can verify the company." })
    if (turnstileOn && !human) return setErrors({ email: "One second: we’re checking you’re not a bot. Try again in a moment." })
    setErrors({})
    setPending(true)
    const res = await requestRecruiterCode(value, human).catch(() => null)
    setPending(false)
    if (!res) return setErrors({ email: "We couldn’t reach the server. Try again." })
    if (!res.ok) return setErrors({ email: res.error })
    setLive(res.live)
    setSentAt(Date.now())
    setStep("code")
  }

  async function checkCode() {
    if (live) {
      setPending(true)
      const res = await confirmRecruiterCode(email.trim().toLowerCase(), code.trim()).catch(() => null)
      setPending(false)
      if (!res || !res.ok) return setErrors({ code: res ? res.error : "We couldn’t reach the server. Try again." })
      if (res.existing) {
        // Already has access, or a request in review: no second request
        clearLocalData()
        window.location.assign("/r/search?hi=back")
        return
      }
    } else {
      if (code.trim() !== DEMO_OTP) return setErrors({ code: "That code doesn’t match. Check the latest email from us." })
      setPending(true)
      await new Promise((r) => setTimeout(r, 600))
      setPending(false)
    }
    setErrors({})
    const k = companyForDomain(domain)
    setKnown(k)
    if (!k) setCompany((c) => ({ ...c, website: c.website || domain }))
    setStep(k ? "you" : "company")
  }

  function checkCompany() {
    const e: Record<string, string> = {}
    if (!company.name.trim()) e.name = "Add your company’s name."
    if (!company.sector) e.sector = "Choose a sector."
    if (!company.stage) e.stage = "Choose a stage."
    if (!company.size) e.size = "Choose a size."
    setErrors(e)
    if (!Object.keys(e).length) setStep("you")
  }

  async function finish() {
    const e: Record<string, string> = {}
    if (!you.name.trim()) e.name = "Add your name."
    if (!you.title.trim()) e.title = "Add your title."
    if (!you.hiresFor.length) e.hiresFor = "Pick at least one."
    if (!you.volume) e.volume = "Choose roughly how many."
    if (!you.agree) e.agree = "Please agree to the recruiter rules."
    setErrors(e)
    if (Object.keys(e).length) return
    setPending(true)
    if (!live) await new Promise((r) => setTimeout(r, 900))
    const c: Company =
      known ??
      ({
        id: `c-${domain.replace(/[^a-z0-9]/g, "-")}`,
        name: company.name.trim(),
        domain,
        sector: company.sector,
        stage: company.stage as CompanyStage,
        stageLabel: stageOptions.find((s) => s.value === company.stage)?.label ?? "",
        size: company.size,
      } satisfies Company)
    const account = { name: you.name.trim(), title: you.title.trim(), email: email.trim().toLowerCase(), hiresFor: you.hiresFor }
    const leadId = newLeadId()
    const lead = {
      leadId,
      name: account.name,
      workEmail: account.email,
      title: account.title,
      hiresFor: account.hiresFor,
      company: { id: c.id, name: c.name, domain: c.domain, sector: c.sector, stage: c.stage, stageLabel: c.stageLabel, size: c.size },
      hiringVolume: you.volume,
      source: readSource(),
    }
    if (live) {
      // The request must be saved before we promise a review
      const res = await recordRecruiterLead(lead).catch(() => null)
      if (!res?.ok) {
        setPending(false)
        return setErrors({ agree: "We couldn’t save your request. Please try again." })
      }
    } else {
      quietly(() => recordRecruiterLead(lead))
    }
    signUp(account, c)
    useRecruiterStore.getState().setLeadId(leadId)
    router.push("/r/search")
  }

  const back = () => setStep(ORDER[Math.max(0, index - (step === "you" && known ? 2 : 1))])

  return (
    <div>
      <div className="flex items-center justify-between gap-4 text-sm text-fg-muted">
        <span>Step {index + 1} of 4</span>
        {index > 0 && (
          <button type="button" onClick={back} className="inline-flex items-center gap-1 rounded-md outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/30">
            <ArrowLeftIcon aria-hidden className="size-4" /> Back
          </button>
        )}
      </div>
      <Progress value={((index + 1) / 4) * 100} className="mt-3 h-1" aria-label="Sign-up progress" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} {...fade} className="mt-10">
          {step === "email" && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void sendCode()
              }}
              className="grid gap-6"
            >
              <header>
                <span className="flex size-11 items-center justify-center rounded-xl bg-lime/10">
                  <MailIcon aria-hidden className="size-5 text-lime" />
                </span>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-sm text-lime">
                  Early access · now onboarding hiring teams
                </p>
                <h1 className="mt-4 font-display text-h1">Request early access.</h1>
                <p className="mt-2 leading-relaxed text-fg-soft">
                  Start with your company email. Only verified companies can search the pool, so candidates can trust
                  who’s looking. We let teams in a few at a time.
                </p>
              </header>
              <Field label="Work email" error={errors.email}>
                {(p) => (
                  <Input
                    {...p}
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                )}
              </Field>
              <Turnstile onToken={setHuman} />
              <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-fit">
                Send code <ArrowRightIcon />
              </Button>
              {showPreviewControls && !live && (
                <p className="rounded-xl border border-dashed border-hairline-strong p-3 text-sm text-fg-muted">
                  Preview: try <span className="font-semibold text-fg">you@ledgerline.in</span> for a company we already
                  know, or any company address to add a new one.
                </p>
              )}
            </form>
          )}

          {step === "code" && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void checkCode()
              }}
              className="grid gap-6"
            >
              <header>
                <h1 className="font-display text-h1">Check your inbox.</h1>
                <p className="mt-2 leading-relaxed text-fg-soft">
                  We sent a 6-digit code to <span className="font-semibold text-fg">{email.trim().toLowerCase()}</span>.
                </p>
              </header>
              <Field label="Code" error={errors.code}>
                {(p) => (
                  <Input
                    {...p}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="••••••"
                    className="font-mono text-lg tracking-[0.4em]"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  />
                )}
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" size="lg" disabled={pending}>
                  Verify email <ArrowRightIcon />
                </Button>
                <Button type="button" variant="ghost" disabled={left > 0} onClick={() => sendCode()}>
                  {left > 0 ? `Resend in ${left}s` : "Resend code"}
                </Button>
              </div>
              {showPreviewControls && (
                <p className="rounded-xl border border-dashed border-hairline-strong p-3 text-sm text-fg-muted">
                  Preview: the code is <span className="font-mono font-semibold text-fg">{DEMO_OTP}</span>.
                </p>
              )}
            </form>
          )}

          {step === "company" && (
            <div className="grid gap-6">
              <header>
                <span className="flex size-11 items-center justify-center rounded-xl bg-lime/10">
                  <BuildingIcon aria-hidden className="size-5 text-lime" />
                </span>
                <h1 className="mt-5 font-display text-h1">Tell us about the company.</h1>
                <p className="mt-2 leading-relaxed text-fg-soft">
                  Candidates see this when you unlock them, and use it to decide who can find them.
                </p>
              </header>
              <Field label="Company name" error={errors.name}>
                {(p) => <Input {...p} value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />}
              </Field>
              <Field label="Website">
                {(p) => <Input {...p} value={company.website} onChange={(e) => setCompany({ ...company, website: e.target.value })} />}
              </Field>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Sector" error={errors.sector}>
                  {(p) => (
                    <Select value={company.sector || undefined} onValueChange={(sector) => setCompany({ ...company, sector })}>
                      <SelectTrigger id={p.id} aria-invalid={p["aria-invalid"]} aria-describedby={p["aria-describedby"]}>
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {SECTORS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Field>
                <Field label="Size" error={errors.size}>
                  {(p) => (
                    <Select value={company.size || undefined} onValueChange={(size) => setCompany({ ...company, size })}>
                      <SelectTrigger id={p.id} aria-invalid={p["aria-invalid"]} aria-describedby={p["aria-describedby"]}>
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {SIZES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Field>
              </div>
              <FieldGroup label="Stage" hint="Candidates choose the kinds of company they’d join." error={errors.stage}>
                <ChoiceCards
                  type="single"
                  aria-label="Stage"
                  value={company.stage}
                  onValueChange={(v) => setCompany({ ...company, stage: v as CompanyStage })}
                  options={stageOptions}
                />
              </FieldGroup>
              <Field label="GST or CIN" optional hint="Speeds up verification.">
                {(p) => (
                  <Input {...p} value={company.registration} onChange={(e) => setCompany({ ...company, registration: e.target.value })} />
                )}
              </Field>
              <Button size="lg" onClick={checkCompany} className="w-full sm:w-fit">
                Continue <ArrowRightIcon />
              </Button>
            </div>
          )}

          {step === "you" && (
            <div className="grid gap-6">
              <header>
                {known && (
                  <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-positive/30 bg-positive/10 px-3 py-1 text-sm text-positive">
                    <CheckIcon aria-hidden className="size-4" /> {known.name} is already verified with us
                  </p>
                )}
                <h1 className="font-display text-h1">And about you.</h1>
                <p className="mt-2 leading-relaxed text-fg-soft">
                  Candidates see your name and title when you unlock them.
                </p>
              </header>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Your name" error={errors.name}>
                  {(p) => <Input {...p} autoComplete="name" value={you.name} onChange={(e) => setYou({ ...you, name: e.target.value })} />}
                </Field>
                <Field label="Your title" error={errors.title}>
                  {(p) => (
                    <Input
                      {...p}
                      placeholder="e.g. Talent Partner"
                      autoComplete="organization-title"
                      value={you.title}
                      onChange={(e) => setYou({ ...you, title: e.target.value })}
                    />
                  )}
                </Field>
              </div>
              <FieldGroup label="You hire for" error={errors.hiresFor}>
                <ChoiceCards
                  type="multiple"
                  layout="chips"
                  aria-label="You hire for"
                  value={you.hiresFor}
                  onValueChange={(v) => setYou({ ...you, hiresFor: v as JobFunction[] })}
                  options={hireOptions}
                />
              </FieldGroup>
              <FieldGroup label="Hires in the next 3 months" error={errors.volume}>
                <ChoiceCards
                  type="single"
                  layout="chips"
                  aria-label="Hires in the next 3 months"
                  value={you.volume}
                  onValueChange={(v) => setYou({ ...you, volume: v as string })}
                  options={VOLUMES.map((v) => ({ value: v, label: v }))}
                />
              </FieldGroup>
              <div className="grid gap-1.5">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="agree"
                    checked={you.agree}
                    onCheckedChange={(c) => setYou({ ...you, agree: c === true })}
                    aria-invalid={errors.agree ? true : undefined}
                    className="mt-0.5"
                  />
                  <label htmlFor="agree" className="text-[0.9375rem] leading-relaxed text-fg-soft">
                    I agree to the recruiter rules: real roles only, no mass or copy-paste messages, and never ask a
                    candidate for money. Candidates can report misuse. Full{" "}
                    <a href="/terms" target="_blank" className="text-fg underline underline-offset-4">Terms</a> and{" "}
                    <a href="/privacy" target="_blank" className="text-fg underline underline-offset-4">Privacy Policy</a>.
                  </label>
                </div>
                {errors.agree && <p className="pl-8 text-sm text-destructive">{errors.agree}</p>}
              </div>
              <Button size="lg" onClick={() => void finish()} disabled={pending} className="w-full sm:w-fit">
                <ShieldCheckIcon /> Request early access
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
