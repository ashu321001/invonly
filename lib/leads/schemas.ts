import { z } from "zod"

const text = (max: number) => z.string().trim().max(max)
const optionalText = (max: number) => text(max).optional()

/** First-touch attribution, captured on the first page someone lands on */
export const sourceSchema = z
  .object({
    utm_source: optionalText(100),
    utm_medium: optionalText(100),
    utm_campaign: optionalText(150),
    utm_content: optionalText(150),
    utm_term: optionalText(150),
    referrer: optionalText(200),
    landing: optionalText(300),
    at: optionalText(40),
  })
  .partial()
  .default({})

export const candidateLeadSchema = z.object({
  leadId: z.uuid(),
  name: text(120).min(1),
  email: z.email().max(200),
  phone: optionalText(30),
  path: z.enum(["invite", "apply"]).nullable(),
  inviteCode: optionalText(20),
  answers: z.object({
    experience: optionalText(40),
    discipline: optionalText(40),
    location: optionalText(40),
  }),
  source: sourceSchema,
  /** Honeypot: people never see this field, bots fill it in */
  website: z.string().max(200).optional(),
})

export const profileSyncSchema = z.object({
  leadId: z.uuid(),
  step: text(40),
  completedSteps: z.array(text(40)).max(20),
  /** The onboarding answers; size is capped in the action */
  profile: z.record(z.string(), z.unknown()),
})

export const verifiedSchema = z.object({
  leadId: z.uuid(),
  email: z.email().max(200),
  kind: z.enum(["work", "college"]),
})

export const recruiterLeadSchema = z.object({
  leadId: z.uuid(),
  name: text(120).min(1),
  workEmail: z.email().max(200),
  title: optionalText(120),
  hiresFor: z.array(text(40)).max(10),
  company: z.object({
    name: text(150),
    domain: text(150),
    sector: optionalText(100),
    stage: optionalText(40),
    size: optionalText(40),
  }),
  source: sourceSchema,
})

export type CandidateLeadInput = z.input<typeof candidateLeadSchema>
export type ProfileSyncInput = z.input<typeof profileSyncSchema>
export type VerifiedInput = z.input<typeof verifiedSchema>
export type RecruiterLeadInput = z.input<typeof recruiterLeadSchema>
