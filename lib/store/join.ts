"use client"

import { create } from "zustand"
import { browserStorage, usePersistHydrated } from "./hydration"
import { persist } from "zustand/middleware"
import type { EligibilityAnswers, Invite } from "@/types"

/**
 * Join-flow progress, saved in localStorage so a refresh never loses answers.
 * Passwords are never stored here.
 */
type JoinState = {
  path: "invite" | "apply" | null
  invite: Invite | null
  answers: EligibilityAnswers
  step: number
  account: { name: string; email: string; phone: string } | null
  /** Random id of this person’s lead record; null until they sign up (and for demo data) */
  leadId: string | null

  acceptInvite: (invite: Invite) => void
  applyWithoutInvite: () => void
  setAnswer: <K extends keyof EligibilityAnswers>(key: K, value: EligibilityAnswers[K]) => void
  setStep: (step: number) => void
  resetAnswers: () => void
  saveAccount: (account: JoinState["account"]) => void
  setLeadId: (leadId: string | null) => void
  loadFromServer: (data: Pick<JoinState, "account" | "leadId" | "path" | "answers">) => void
  reset: () => void
}

export const useJoinStore = create<JoinState>()(
  persist(
    (set) => ({
      path: null,
      invite: null,
      answers: {},
      step: 0,
      account: null,
      leadId: null,

      acceptInvite: (invite) => set({ path: "invite", invite }),
      applyWithoutInvite: () => set({ path: "apply", invite: null }),
      setAnswer: (key, value) => set((s) => ({ answers: { ...s.answers, [key]: value } })),
      setStep: (step) => set({ step }),
      resetAnswers: () => set({ answers: {}, step: 0 }),
      saveAccount: (account) => set({ account }),
      setLeadId: (leadId) => set({ leadId }),
      loadFromServer: (data) => set(data),
      reset: () => set({ path: null, invite: null, answers: {}, step: 0, account: null, leadId: null }),
    }),
    {
      name: "invonly-join",
      version: 2,
      // v1 answers used the old experience bands and city question: keep the
      // account and invite, and ask the three questions again
      migrate: (persisted) => ({ ...(persisted as Partial<JoinState>), answers: {}, step: 0 }) as JoinState,
      storage: browserStorage(),
      // Rehydrate after mount so server and first client render match
      skipHydration: true,
    }
  )
)

/** Loads saved progress once on the client; returns true when it's ready. */
export const useJoinHydrated = () => usePersistHydrated(useJoinStore.persist)
