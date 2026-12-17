import { z } from "zod"

/**
 * One schema per onboarding screen. They validate the saved section as-is
 * (fields may be undefined while someone is still filling them in).
 */

const lakhs = (required: string) =>
  z
    .number({ error: required })
    .positive(required)
    .max(1000, "That looks too high. Enter the amount in lakhs, e.g. 48.")

/** Screen 1: your work (job basics, current pay and notice) */
export const workSchema = z.object({
  title: z.string().trim().min(2, "Enter your job title."),
  company: z.string().trim().min(2, "Enter your current or most recent company."),
  function: z.string({ error: "Choose your field." }),
  totalYears: z.number({ error: "Choose your total experience." }),
  fixed: lakhs("Enter your current fixed pay."),
  noticeDays: z.number({ error: "Choose your notice period." }),
})

/** Screen 2: what you want, and consent to review and search */
export const goalsSchema = z
  .object({
    status: z.string({ error: "Choose where you are in your search." }),
    roles: z.array(z.string()).min(1, "Pick at least one role.").max(3, "Up to 3 roles."),
    cities: z.array(z.string()).min(1, "Pick at least one location.").max(5, "Pick up to 5 locations."),
    expected: lakhs("Enter the fixed pay you’re aiming for."),
    minimum: z.number().positive().max(1000).optional(),
    consent: z.boolean().optional(),
  })
  // Checked together so every problem on the screen shows at once
  .superRefine((v, ctx) => {
    if (v.consent !== true)
      ctx.addIssue({ code: "custom", path: ["consent"], message: "Needed so we can review your profile and recruiters can find you." })
    if (v.minimum !== undefined && v.minimum > v.expected)
      ctx.addIssue({ code: "custom", path: ["minimum"], message: "Your minimum should be at or below your target." })
  })

export const employmentSchema = z.object({
  company: z.string().trim().min(2, "Enter your current company."),
  title: z.string().trim().min(2, "Enter your job title."),
  function: z.string({ error: "Choose what you do." }),
  startedOn: z.object({ month: z.number(), year: z.number() }).optional(),
  totalYears: z.number({ error: "Choose your total experience." }),
})

export const paySchema = z
  .object({
    fixed: lakhs("Enter your fixed pay."),
    variable: z.number().min(0).max(1000).optional(),
    hasEsops: z.enum(["yes", "no"], { error: "Let us know about ESOPs or RSUs." }),
    esopValue: z.number().optional(),
    noticeDays: z.number({ error: "Choose your notice period." }),
    servingNotice: z.boolean(),
    lastDay: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.hasEsops === "yes" && !(v.esopValue && v.esopValue > 0))
      ctx.addIssue({ code: "custom", path: ["esopValue"], message: "Roughly how much vests each year?" })
    if (v.servingNotice && !v.lastDay)
      ctx.addIssue({ code: "custom", path: ["lastDay"], message: "Add your last working day." })
  })

export const preferencesSchema = z.object({
  status: z.string({ error: "Choose where you are in your search." }),
  roles: z.array(z.string()).min(1, "Pick at least one role."),
  cities: z.array(z.string()).min(1, "Pick at least one location.").max(5, "Pick up to 5 locations."),
  stages: z.array(z.string()).min(1, "Pick at least one kind of company."),
})

export const expectationsSchema = z
  .object({
    expected: lakhs("Enter the fixed pay you’re aiming for."),
    minimum: lakhs("Enter the lowest fixed pay you’d move for."),
    reasons: z.array(z.string()).min(1, "Pick at least one reason."),
    offerInHand: z.enum(["yes", "no"], { error: "Let us know if you have an offer." }),
    offerAmount: z.number().optional(),
    offerDeadline: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.minimum > v.expected)
      ctx.addIssue({ code: "custom", path: ["minimum"], message: "Your minimum should be at or below your target." })
    if (v.offerInHand === "yes" && !(v.offerAmount && v.offerAmount > 0))
      ctx.addIssue({ code: "custom", path: ["offerAmount"], message: "Enter the offer’s fixed pay." })
  })

export const educationSchema = z.object({
  degree: z.string({ error: "Choose your highest degree." }),
  college: z.string().trim().min(2, "Enter your college."),
  gradYear: z.number({ error: "Choose your graduation year." }),
  skills: z
    .array(z.string())
    .min(3, "Add at least 3 skills.")
    .max(10, "Up to 10 skills."),
  proof: z.array(
    z.object({
      kind: z.string(),
      url: z.url({ protocol: /^https?$/, error: "Enter a full link, starting with https://" }),
    })
  ),
})

export const privacySchema = z.object({
  consentReview: z.literal(true, "Needed so our team can review your profile."),
  consentShare: z.literal(true, "Needed so verified recruiters can find you."),
})

/** Flatten zod issues into { "path.to.field": "message" }, first message wins. */
export function issuesToErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join(".")
    if (!(key in out)) out[key] = issue.message
  }
  return out
}
