import type { Plan } from "@/types/recruiter"

/** Placeholder pricing for Phase 1. All amounts in rupees. */
export type PlanInfo = {
  id: Plan
  name: string
  price: number | null
  seats: number | null
  creditsPerMonth: number | null
  blurb: string
  features: string[]
}

export const plans: PlanInfo[] = [
  {
    id: "starter",
    name: "Starter",
    price: 14_999,
    seats: 1,
    creditsPerMonth: 20,
    blurb: "For a founder or a single recruiter hiring a few roles.",
    features: ["20 unlocks a month", "1 recruiter seat", "Saved searches", "Unlocked pipeline and notes"],
  },
  {
    id: "growth",
    name: "Growth",
    price: 39_999,
    seats: 3,
    creditsPerMonth: 75,
    blurb: "For a hiring team with several open roles.",
    features: ["75 unlocks a month", "3 recruiter seats", "Everything in Starter", "Shared pipeline across the team"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    seats: null,
    creditsPerMonth: null,
    blurb: "For large teams and hiring partners.",
    features: ["Custom unlocks and seats", "Dedicated account manager", "Invoicing and purchase orders", "SSO"],
  },
]

export const creditPacks = [
  { credits: 10, price: 9_000 },
  { credits: 50, price: 40_000 },
]

/** One credit unlocks one profile. Unlocking the same person again within this window is free. */
export const UNLOCK_COST = 1
export const FREE_REUNLOCK_DAYS = 365

export const planById = (id: Plan) => plans.find((p) => p.id === id)!

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`
