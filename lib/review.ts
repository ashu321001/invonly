/**
 * Verification, review and decision rules for the candidate side.
 * Pure functions; pass `now` in where time matters.
 */
import { describeEmployer } from "@/data/companies"
import { stepHref, type StepId } from "@/lib/onboarding/steps"
import type { Verification } from "@/types/candidate"
import type { JobFunction, Profile } from "@/types/profile"

/* Review timing ------------------------------------------------------- */

export const REVIEW_TARGET_HOURS = 72
/** Not-now members can reapply after this many months. */
export const REAPPLY_MONTHS = 6
/** Waitlisted members are looked at again within this many weeks. */
export const WAITLIST_WEEKS = 6

const HOUR = 3_600_000

export function reviewClock(submittedAt: string, now: Date) {
  const elapsed = Math.max(0, (now.getTime() - new Date(submittedAt).getTime()) / HOUR)
  const left = REVIEW_TARGET_HOURS - elapsed
  return {
    hoursLeft: Math.max(0, Math.ceil(left)),
    overdue: left <= 0,
    /** 0–1, for a progress bar */
    progress: Math.min(1, elapsed / REVIEW_TARGET_HOURS),
  }
}

export function addMonths(d: Date | string, months: number): Date {
  const out = new Date(d)
  out.setMonth(out.getMonth() + months)
  return out
}

export function addDays(d: Date | string, days: number): Date {
  return new Date(new Date(d).getTime() + days * 24 * HOUR)
}

/* Email verification ---------------------------------------------------- */

/** Demo only: the code that always works in Phase 1. */
export const DEMO_OTP = "246810"
export const RESEND_SECONDS = 30

const personalDomains = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com",
  "live.com", "icloud.com", "me.com", "rediffmail.com", "protonmail.com", "proton.me",
  "aol.com", "zoho.com", "yandex.com",
])

export const domainOf = (email: string) => email.trim().toLowerCase().split("@")[1] ?? ""

export const isPersonalDomain = (domain: string) => personalDomains.has(domain)

/** College domains in India mostly end like these. */
export const isCollegeDomain = (domain: string) =>
  /\.(ac\.in|edu\.in|edu|ac\.uk)$/.test(domain) || /(^|\.)(iit|nit|iiit|bits|iim)[a-z-]*\./.test(domain)

const knownDomains: Record<string, string> = {
  "Info Edge": "infoedge.com",
  "Urban Company": "urbancompany.com",
  upGrad: "upgrad.com",
  PolicyBazaar: "policybazaar.com",
  MakeMyTrip: "makemytrip.com",
  Dream11: "dream11.com",
  "NIT Tiruchirappalli": "nitt.edu",
  "IIT Bombay": "iitb.ac.in",
  "IIT Delhi": "iitd.ac.in",
  "IIT Madras": "smail.iitm.ac.in",
  "BITS Pilani": "pilani.bits-pilani.ac.in",
  "IIIT Hyderabad": "iiit.ac.in",
}

/** A best guess at an organisation's email domain, for the field's hint. */
export function suggestDomain(name: string, kind: Verification["kind"]): string | undefined {
  const n = name.trim()
  if (!n) return undefined
  if (knownDomains[n]) return knownDomains[n]
  if (kind === "college") return undefined
  return n.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com"
}

export type EmailCheck = { ok: true; domain: string } | { ok: false; error: string }

export function checkVerificationEmail(email: string, kind: Verification["kind"]): EmailCheck {
  const value = email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { ok: false, error: "Enter a full email address." }
  const domain = domainOf(value)
  if (isPersonalDomain(domain)) {
    return {
      ok: false,
      error:
        kind === "work"
          ? "That’s a personal address. Use the email your employer gave you."
          : "That’s a personal address. Use the email your college gave you.",
    }
  }
  if (kind === "college" && !isCollegeDomain(domain)) {
    return { ok: false, error: "That doesn’t look like a college address. It usually ends in .ac.in or .edu." }
  }
  return { ok: true, domain }
}

/* Completeness ---------------------------------------------------------- */

export type CompletenessItem = { label: string; done: boolean; href?: string; weight: number }

export function completeness(p: Profile, verification?: Verification | null) {
  const step = (id: StepId) => stepHref(id)
  const items: CompletenessItem[] = [
    { label: "Email verified", done: !!verification, href: "/verify", weight: 20 },
    {
      label: "Your work",
      done: !!(p.employment.company && p.employment.title && p.employment.function) && p.employment.totalYears !== undefined && p.pay.fixed !== undefined,
      href: step("work"),
      weight: 15,
    },
    {
      label: "What you want",
      done: !!p.preferences.status && p.preferences.roles.length > 0 && p.preferences.cities.length > 0 && p.expectations.expected !== undefined,
      href: step("goals"),
      weight: 15,
    },
    { label: "CV uploaded", done: !!p.cv, href: step("cv"), weight: 15 },
    { label: "Five or more skills", done: p.education.skills.length >= 5, href: step("education"), weight: 10 },
    { label: "Proof of work", done: p.education.proof.some((x) => x.url.trim()), href: step("education"), weight: 10 },
    { label: "Education", done: !!(p.education.degree && p.education.college), href: step("education"), weight: 5 },
    { label: "Bonus and equity", done: p.pay.hasEsops !== undefined, href: step("pay"), weight: 5 },
    { label: "Why you’d move", done: p.expectations.reasons.length > 0, href: step("expectations"), weight: 5 },
  ]
  const total = items.reduce((n, i) => n + i.weight, 0)
  const score = Math.round((items.reduce((n, i) => n + (i.done ? i.weight : 0), 0) / total) * 100)
  return { score, items }
}

/* Decisions ------------------------------------------------------------- */

export type Decision = "accepted" | "waitlist" | "not_now"

export const decisionHref: Record<Decision, string> = {
  accepted: "/decision/accepted",
  waitlist: "/decision/waitlist",
  not_now: "/decision/not-now",
}

const functionNoun: Record<JobFunction, string> = {
  product: "product",
  engineering: "engineering",
  "data-ml": "data and machine learning",
  "eng-management": "engineering leadership",
  design: "design",
  marketing: "marketing",
  sales: "sales and business development",
  operations: "operations and strategy",
  finance: "finance",
  hr: "people and HR",
  other: "your field",
}

const yearsWord = (n?: number) => (n === undefined ? "" : n === 0 ? "under a year" : n === 1 ? "one year" : `${n} years`)

/** The specific reason shown on the accepted screen. */
export function acceptedReason(p: Profile, verification?: Verification | null): { lead: string; points: string[] } {
  const fn = p.employment.function ? functionNoun[p.employment.function] : "your field"
  const sector = describeEmployer(p.employment.company)?.split(" · ")[0]?.toLowerCase()
  const years = yearsWord(p.employment.totalYears)
  const proof = p.education.proof.filter((x) => x.url.trim()).length
  const skills = p.education.skills.slice(0, 3)

  const lead = years
    ? `${capitalise(years)} in ${fn}${sector ? ` at a ${sector} company` : ""}, and work we could check.`
    : `Clear depth in ${fn}, and work we could check.`

  const points = [
    p.employment.title && `${p.employment.title}${skills.length ? `, strongest in ${listJoin(skills)}` : ""}.`,
    proof > 0 && `${proof === 1 ? "A proof-of-work link" : `${proof} proof-of-work links`} showing real, shipped work.`,
    verification && `Verified through your ${verification.kind === "work" ? "work" : "college"} email at ${verification.domain}.`,
    p.preferences.roles.length > 0 && `Clear about what you want: ${listJoin(p.preferences.roles.slice(0, 2))}.`,
  ].filter(Boolean) as string[]

  return { lead, points }
}

/** Why someone is on the waitlist, and what would change it. */
export function waitlistReason(p: Profile) {
  const fn = p.employment.function ? functionNoun[p.employment.function] : "your field"
  const city = p.preferences.cities[0] ?? "your city"
  const hasProof = p.education.proof.some((x) => x.url.trim())
  const changes = [
    !hasProof && { label: "Add a proof-of-work link", detail: "A repo, a launch or a write-up you’re proud of. It’s the strongest signal we see.", href: stepHref("education") },
    p.preferences.cities.length < 2 && { label: "Add a second city, or Remote", detail: "More recruiters can reach you.", href: stepHref("preferences") },
    p.preferences.stages.length < 3 && { label: "Widen the kinds of company", detail: "Each kind you add puts you in more searches.", href: stepHref("preferences") },
    !p.pay.servingNotice && (p.pay.noticeDays ?? 0) >= 90 && { label: "Tell us about a buyout", detail: "A 90-day notice rules you out of many searches.", href: stepHref("pay") },
  ].filter(Boolean) as { label: string; detail: string; href: string }[]

  return {
    lead: `Your profile is strong. Right now we have more ${fn} members in ${city} than recruiters are searching for, so we’re holding new places for a few weeks.`,
    changes: changes.length ? changes : [{ label: "Keep your preferences current", detail: "We’ll look again as soon as demand catches up.", href: stepHref("preferences") }],
  }
}

/** A kind, specific reason for "not now", and what would help next time. */
export function notNowReason(p: Profile) {
  const hasProof = p.education.proof.some((x) => x.url.trim())
  if (!p.cv && !hasProof) {
    return {
      lead: "We couldn’t see enough of your work to judge it fairly: there was no CV and no proof-of-work link.",
      helps: ["Upload your CV", "Add one or two links to work you’ve shipped", "Describe the scope you own in your current role"],
    }
  }
  return {
    lead: "We look for a clear track record of owning outcomes. From your profile we couldn’t yet see the scope of what you’ve led.",
    helps: ["Proof of work that shows what you owned, not just what you worked on", "A role with a larger scope, even for a year", "A short note on the biggest thing you’ve shipped"],
  }
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function listJoin(xs: string[]) {
  if (xs.length <= 1) return xs.join("")
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`
}
