import type { CompanyStage, JobFunction, NoticeDays, SearchStatus } from "@/types/profile"

export const stageLabels: Record<CompanyStage, string> = {
  early: "Early stage",
  growth: "Growth stage",
  late: "Late stage",
  listed: "Listed",
  gcc: "Global India centre",
}

/** For "Wants … companies" */
export const stageWants: Record<CompanyStage, string> = {
  early: "early-stage",
  growth: "growth-stage",
  late: "late-stage",
  listed: "listed",
  gcc: "global India centre",
}

export const functionLabels: Record<JobFunction, string> = {
  product: "Product",
  engineering: "Engineering",
  "data-ml": "Data and ML",
  "eng-management": "Engineering management",
  design: "Design",
  marketing: "Marketing",
  sales: "Sales and business development",
  operations: "Operations and strategy",
  finance: "Finance",
  hr: "HR and people",
  other: "Something else",
}

/** For choice lists, in the order people expect */
export const functionOptions = (Object.keys(functionLabels) as JobFunction[]).map((value) => ({ value, label: functionLabels[value] }))

export const statusLabels: Record<SearchStatus, string> = {
  active: "Actively looking",
  open: "Open to the right role",
  exploring: "Just exploring",
}

export const noticeOptions: { value: NoticeDays; label: string }[] = [
  { value: 0, label: "Immediate" },
  { value: 15, label: "Up to 15 days" },
  { value: 30, label: "Up to 30 days" },
  { value: 60, label: "Up to 60 days" },
  { value: 90, label: "Any notice" },
]
