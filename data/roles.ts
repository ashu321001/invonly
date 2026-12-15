import type { Role } from "@/types"

/**
 * Sample roles for Phase 1. Realistic for India's product and engineering
 * market (pay in lakhs, CTC conventions), but entirely fictional.
 */
export const exampleRoles: Role[] = [
  {
    id: "spm-payments",
    title: "Senior Product Manager",
    team: "Payments",
    company: { descriptor: "Series C fintech", sector: "Fintech", stage: "Series C", size: "600 people" },
    city: "Bengaluru",
    workMode: "Hybrid",
    experience: { min: 5, max: 8 },
    pay: { min: 48, max: 62, basis: "fixed", extras: ["ESOPs"] },
    hook: "Own checkout end to end as the team rebuilds it on UPI.",
  },
  {
    id: "staff-platform",
    title: "Staff Software Engineer",
    team: "Platform",
    company: { descriptor: "Listed SaaS company", sector: "SaaS", stage: "Public", size: "3,000 people" },
    city: "Bengaluru",
    workMode: "Hybrid",
    experience: { min: 7, max: 8 },
    pay: { min: 70, max: 90, basis: "fixed", extras: ["RSUs"] },
    hook: "Set the direction for the infrastructure 40 product teams build on.",
  },
  {
    id: "pm-growth",
    title: "Product Manager",
    team: "Growth",
    company: { descriptor: "Series B consumer app", sector: "Consumer", stage: "Series B", size: "180 people" },
    city: "Gurgaon",
    workMode: "On-site",
    experience: { min: 3, max: 5 },
    pay: { min: 32, max: 42, basis: "fixed", extras: ["ESOPs"] },
    hook: "First growth PM, reporting to the CPO, with a real experimentation budget.",
  },
  {
    id: "sbe-lending",
    title: "Senior Backend Engineer",
    team: "Lending",
    company: { descriptor: "Late-stage fintech", sector: "Fintech", stage: "Series E", size: "1,200 people" },
    city: "Gurgaon",
    workMode: "Hybrid",
    experience: { min: 4, max: 7 },
    pay: { min: 38, max: 52, basis: "fixed", extras: ["ESOPs"] },
    hook: "Build the credit engine behind ₹2,000 Cr of monthly disbursals.",
  },
  {
    id: "em-mobile",
    title: "Engineering Manager",
    team: "Mobile",
    company: { descriptor: "Series D commerce company", sector: "Commerce", stage: "Series D", size: "900 people" },
    city: "Bengaluru",
    workMode: "Hybrid",
    experience: { min: 6, max: 8 },
    pay: { min: 75, max: 100, basis: "total", extras: ["ESOPs"] },
    hook: "Lead 12 engineers on an app used by 20 million people a month.",
  },
  {
    id: "mle-search",
    title: "Machine Learning Engineer",
    team: "Search & Ranking",
    company: { descriptor: "Global SaaS India centre", sector: "SaaS", stage: "Public", size: "800 in India" },
    city: "Bengaluru",
    workMode: "Hybrid",
    experience: { min: 3, max: 6 },
    pay: { min: 45, max: 60, basis: "fixed", extras: ["RSUs"] },
    hook: "Ship ranking models to production, not slide decks.",
  },
]
