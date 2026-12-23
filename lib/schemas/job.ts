import { z } from "zod"
import { functionLabels } from "@/lib/format-labels"
import type { JobFunction } from "@/types/profile"

const functions = Object.keys(functionLabels) as [JobFunction, ...JobFunction[]]

/** A job form, checked the same way in the browser and on the server */
export const jobInputSchema = z
  .object({
    title: z.string().trim().min(3, "Add a job title.").max(90, "Keep the title under 90 characters."),
    function: z.enum(functions, { error: "Choose a field." }),
    experienceMin: z.number().int().min(0).max(40),
    experienceMax: z.number().int().min(0).max(40),
    locations: z.array(z.string().trim().min(1).max(60)).max(8, "Up to 8 locations."),
    workMode: z.enum(["onsite", "hybrid", "remote"]),
    payMin: z.number({ error: "Add the lowest fixed pay." }).positive("Add the lowest fixed pay.").max(2000),
    payMax: z.number({ error: "Add the highest fixed pay." }).positive("Add the highest fixed pay.").max(2000),
    jobType: z.enum(["full_time", "contract", "internship"]),
    description: z
      .string()
      .trim()
      .min(80, "Describe the role in at least a few sentences (80+ characters).")
      .max(8000, "Keep the description under 8,000 characters."),
    skills: z.array(z.string().trim().min(1).max(40)).max(12, "Up to 12 skills."),
    confidential: z.boolean(),
    companyName: z.string().trim().max(80).optional(),
    companyDomain: z.string().trim().toLowerCase().max(80).optional(),
    companyStage: z.enum(["early", "growth", "late", "listed", "gcc"]).optional(),
    companySector: z.string().trim().max(40).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.experienceMax < v.experienceMin) ctx.addIssue({ code: "custom", path: ["experienceMax"], message: "The most must be at least the least." })
    if (v.payMax < v.payMin) ctx.addIssue({ code: "custom", path: ["payMax"], message: "The highest pay must be at least the lowest." })
    if (v.payMax > v.payMin * 3) ctx.addIssue({ code: "custom", path: ["payMax"], message: "Keep the range realistic: the top can be at most 3× the bottom." })
    if (v.workMode !== "remote" && v.locations.length === 0) ctx.addIssue({ code: "custom", path: ["locations"], message: "Add at least one location, or choose Remote." })
  })

export type JobInputValues = z.infer<typeof jobInputSchema>
