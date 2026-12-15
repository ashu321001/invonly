"use client"

import * as React from "react"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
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

  acceptInvite: (invite: Invite) => void
  applyWithoutInvite: () => void
  setAnswer: <K extends keyof EligibilityAnswers>(key: K, value: EligibilityAnswers[K]) => void
  setStep: (step: number) => void
  resetAnswers: () => void
  saveAccount: (account: JoinState["account"]) => void
}

export const useJoinStore = create<JoinState>()(
  persist(
    (set) => ({
      path: null,
      invite: null,
      answers: {},
      step: 0,
      account: null,

      acceptInvite: (invite) => set({ path: "invite", invite }),
      applyWithoutInvite: () => set({ path: "apply", invite: null }),
      setAnswer: (key, value) => set((s) => ({ answers: { ...s.answers, [key]: value } })),
      setStep: (step) => set({ step }),
      resetAnswers: () => set({ answers: {}, step: 0 }),
      saveAccount: (account) => set({ account }),
    }),
    {
      name: "invonly-join",
      version: 1,
      // `window.` so the server (no window) quietly gets no storage
      storage: createJSONStorage(() => window.localStorage),
      // Rehydrate after mount so server and first client render match
      skipHydration: true,
    }
  )
)

const subscribeHydration = (onChange: () => void) => useJoinStore.persist.onFinishHydration(onChange)
const getHydrated = () => useJoinStore.persist.hasHydrated()
const getServerHydrated = () => false

/** Loads saved progress once on the client; returns true when it's ready. */
export function useJoinHydrated(): boolean {
  const hydrated = React.useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated)
  React.useEffect(() => {
    if (!useJoinStore.persist.hasHydrated()) void useJoinStore.persist.rehydrate()
  }, [])
  return hydrated
}
