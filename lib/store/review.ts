"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Decision } from "@/lib/review"
import type { Verification } from "@/types/candidate"
import { browserStorage, usePersistHydrated } from "./hydration"

/**
 * Verification and the membership decision. Phase 1 has no backend, so the
 * decision is set by the preview controls. Only the email domain is kept.
 */
type ReviewState = {
  verification: Verification | null
  decision: Decision | null
  decidedAt: string | null
  memberNo: number | null
  /** The reviewer’s own words, when a person made the decision */
  decisionNote: string | null

  verify: (v: Omit<Verification, "verifiedAt">) => void
  decide: (decision: Decision) => void
  clearDecision: () => void
  loadFromServer: (data: Pick<ReviewState, "verification" | "decision" | "decidedAt" | "memberNo" | "decisionNote">) => void
  reset: () => void
}

/** Phase 1 sample: the next member number in the pool. */
const NEXT_MEMBER_NO = 128

const initial = { verification: null, decision: null, decidedAt: null, memberNo: null, decisionNote: null }

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      ...initial,
      verify: (v) => set({ verification: { ...v, verifiedAt: new Date().toISOString() } }),
      decide: (decision) =>
        set((s) => ({
          decision,
          decidedAt: new Date().toISOString(),
          decisionNote: null,
          memberNo: decision === "accepted" ? (s.memberNo ?? NEXT_MEMBER_NO) : s.memberNo,
        })),
      clearDecision: () => set({ decision: null, decidedAt: null, decisionNote: null }),
      loadFromServer: (data) => set(data),
      reset: () => set(initial),
    }),
    {
      name: "invonly-review",
      version: 1,
      storage: browserStorage(),
      skipHydration: true,
      partialize: ({ verification, decision, decidedAt, memberNo, decisionNote }) => ({ verification, decision, decidedAt, memberNo, decisionNote }),
    }
  )
)

export const useReviewHydrated = () => usePersistHydrated(useReviewStore.persist)
