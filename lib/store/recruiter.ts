"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { hiringCompanies } from "@/data/recruiters"
import { FREE_REUNLOCK_DAYS, planById, UNLOCK_COST } from "@/data/plans"
import { defaultFilters } from "@/lib/recruiter"
import type { JobFunction } from "@/types/profile"
import type {
  Company,
  CreditTransaction,
  PipelineEntry,
  PipelineStage,
  Plan,
  ProfileView,
  RecruiterFilters,
  SavedSearch,
  TeamMember,
  Unlock,
} from "@/types/recruiter"
import { browserStorage, usePersistHydrated } from "./hydration"

/** The signed-in recruiter in this browser. */
export const ME_RECRUITER = "r-me"

export type RecruiterAccount = { name: string; title: string; email: string; hiresFor: JobFunction[] }

export type UnlockResult = { ok: true; free: boolean } | { ok: false; reason: "no-plan" | "no-credits" }

type RecruiterState = {
  account: RecruiterAccount | null
  /** Random id of this recruiter’s lead record; null for the demo recruiter */
  leadId: string | null
  company: Company | null
  verification: "none" | "pending" | "verified" | "declined"
  /** The reviewer’s reason, when access was declined */
  decisionNote: string | null
  submittedAt: string | null
  plan: Plan | null
  credits: number
  transactions: CreditTransaction[]
  unlocks: Unlock[]
  views: ProfileView[]
  saved: SavedSearch[]
  pipeline: Record<string, PipelineEntry>
  team: TeamMember[]
  filters: RecruiterFilters
  /** Signed in on the live site: credits, unlocks and stages come from the database */
  live: boolean

  /** Live site: take credits, unlocks and stages from the database */
  loadLive: (data: { credits: number; unlocks: { candidateId: string; at: string; stage: PipelineStage | null; note: string; label: string | null }[] }) => void
  /** Live site: an unlock the server just made */
  addLiveUnlock: (candidateId: string, credits: number) => void
  signUp: (account: RecruiterAccount, company: Company) => void
  setLeadId: (leadId: string | null) => void
  /** Signed in: take the account, company and status from the database */
  loadFromServer: (data: Pick<RecruiterState, "account" | "company" | "verification" | "submittedAt" | "leadId" | "decisionNote">) => void
  approve: () => void
  choosePlan: (plan: Plan) => void
  buyCredits: (credits: number) => void
  setCredits: (credits: number) => void
  unlock: (candidateId: string, searchId?: string) => UnlockResult
  isUnlocked: (candidateId: string) => boolean
  view: (candidateId: string) => void
  setFilters: (patch: Partial<RecruiterFilters>) => void
  resetFilters: () => void
  saveSearch: (label: string, ids: string[]) => void
  markSeen: (id: string, ids: string[]) => void
  removeSaved: (id: string) => void
  setStage: (candidateId: string, stage: PipelineStage) => void
  setNote: (candidateId: string, note: string) => void
  invite: (name: string, email: string) => void
  removeMember: (id: string) => void
  reset: () => void
}

const initial = {
  decisionNote: null as string | null,
  account: null,
  leadId: null as string | null,
  company: null,
  verification: "none" as const,
  submittedAt: null,
  plan: null,
  credits: 0,
  transactions: [],
  unlocks: [],
  views: [],
  saved: [],
  pipeline: {},
  team: [],
  filters: defaultFilters,
  live: false,
}

const DAY = 86_400_000
const id = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`

/** A known sample company for this domain, or a new one built from the sign-up form. */
export function companyForDomain(domain: string): Company | undefined {
  return hiringCompanies.find((c) => c.domain === domain.toLowerCase())
}

export const useRecruiterStore = create<RecruiterState>()(
  persist(
    (set, get) => ({
      ...initial,

      setLeadId: (leadId) => set({ leadId }),
      loadLive: ({ credits, unlocks }) =>
        set((s) => ({
          live: true,
          credits,
          unlocks: unlocks.map((u) => ({
            id: `u-${u.candidateId}`,
            candidateId: u.candidateId,
            recruiterId: ME_RECRUITER,
            companyId: s.company?.id ?? "",
            at: u.at,
            credits: UNLOCK_COST,
          })),
          pipeline: Object.fromEntries(
            unlocks.map((u) => [u.candidateId, { stage: u.stage ?? "contacted", note: u.note, updatedAt: u.at }])
          ),
        })),
      addLiveUnlock: (candidateId, credits) =>
        set((s) =>
          s.unlocks.some((u) => u.candidateId === candidateId)
            ? { credits }
            : {
                credits,
                unlocks: [
                  { id: `u-${candidateId}`, candidateId, recruiterId: ME_RECRUITER, companyId: s.company?.id ?? "", at: new Date().toISOString(), credits: UNLOCK_COST },
                  ...s.unlocks,
                ],
              }
        ),
      loadFromServer: (data) => set(data),
      signUp: (account, company) =>
        set({
          account,
          company,
          verification: "pending",
          submittedAt: new Date().toISOString(),
          team: [{ id: ME_RECRUITER, name: account.name, email: account.email, role: "admin", status: "active" }],
        }),
      approve: () => set({ verification: "verified" }),

      choosePlan: (plan) => {
        const info = planById(plan)
        const grant = info.creditsPerMonth ?? 200
        const s = get()
        set({
          plan,
          credits: s.credits + grant,
          transactions: [
            { id: id("tx"), companyId: s.company?.id ?? "", kind: "grant", amount: grant, at: new Date().toISOString() },
            ...s.transactions,
          ],
        })
      },
      buyCredits: (credits) => {
        const s = get()
        set({
          credits: s.credits + credits,
          transactions: [
            { id: id("tx"), companyId: s.company?.id ?? "", kind: "purchase", amount: credits, at: new Date().toISOString() },
            ...s.transactions,
          ],
        })
      },
      setCredits: (credits) => set({ credits }),

      isUnlocked: (candidateId) => get().unlocks.some((u) => u.candidateId === candidateId),

      unlock: (candidateId, searchId) => {
        const s = get()
        const now = Date.now()
        const recent = s.unlocks.find((u) => u.candidateId === candidateId && now - new Date(u.at).getTime() < FREE_REUNLOCK_DAYS * DAY)
        if (recent) return { ok: true, free: true }
        if (!s.plan) return { ok: false, reason: "no-plan" }
        if (s.credits < UNLOCK_COST) return { ok: false, reason: "no-credits" }
        const unlock: Unlock = {
          id: id("u"),
          candidateId,
          recruiterId: ME_RECRUITER,
          companyId: s.company?.id ?? "",
          searchId,
          at: new Date().toISOString(),
          credits: UNLOCK_COST,
        }
        set({
          credits: s.credits - UNLOCK_COST,
          unlocks: [unlock, ...s.unlocks],
          transactions: [
            {
              id: id("tx"),
              companyId: unlock.companyId,
              recruiterId: ME_RECRUITER,
              kind: "unlock",
              amount: -UNLOCK_COST,
              at: unlock.at,
              unlockId: unlock.id,
            },
            ...s.transactions,
          ],
          pipeline: { ...s.pipeline, [candidateId]: { stage: "contacted", note: "", updatedAt: unlock.at } },
        })
        return { ok: true, free: false }
      },

      view: (candidateId) => {
        const s = get()
        const last = s.views.find((v) => v.candidateId === candidateId)
        // Count a view once per hour per candidate
        if (last && Date.now() - new Date(last.at).getTime() < 3_600_000) return
        set({
          views: [{ id: id("v"), candidateId, companyId: s.company?.id ?? "", at: new Date().toISOString() }, ...s.views].slice(0, 500),
        })
      },

      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      resetFilters: () => set({ filters: defaultFilters }),

      saveSearch: (label, ids) =>
        set((s) => ({
          saved: [{ id: id("ss"), label, filters: s.filters, savedAt: new Date().toISOString(), seenIds: ids }, ...s.saved],
        })),
      markSeen: (sid, ids) => set((s) => ({ saved: s.saved.map((x) => (x.id === sid ? { ...x, seenIds: ids } : x)) })),
      removeSaved: (sid) => set((s) => ({ saved: s.saved.filter((x) => x.id !== sid) })),

      setStage: (candidateId, stage) =>
        set((s) => ({
          pipeline: {
            ...s.pipeline,
            [candidateId]: { note: s.pipeline[candidateId]?.note ?? "", stage, updatedAt: new Date().toISOString() },
          },
        })),
      setNote: (candidateId, note) =>
        set((s) => ({
          pipeline: {
            ...s.pipeline,
            [candidateId]: { stage: s.pipeline[candidateId]?.stage ?? "contacted", note, updatedAt: new Date().toISOString() },
          },
        })),

      invite: (name, email) =>
        set((s) => ({ team: [...s.team, { id: id("tm"), name, email, role: "recruiter", status: "invited" }] })),
      removeMember: (mid) => set((s) => ({ team: s.team.filter((m) => m.id !== mid) })),

      reset: () => set(initial),
    }),
    {
      name: "invonly-recruiter",
      version: 1,
      storage: browserStorage(),
      skipHydration: true,
      partialize: (s) => ({
        account: s.account,
        leadId: s.leadId,
        decisionNote: s.decisionNote,
        company: s.company,
        verification: s.verification,
        submittedAt: s.submittedAt,
        plan: s.plan,
        credits: s.credits,
        transactions: s.transactions,
        unlocks: s.unlocks,
        views: s.views,
        saved: s.saved,
        pipeline: s.pipeline,
        team: s.team,
        filters: s.filters,
      }),
    }
  )
)

export const useRecruiterHydrated = () => usePersistHydrated(useRecruiterStore.persist)
