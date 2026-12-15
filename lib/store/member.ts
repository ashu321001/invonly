"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { SpamReport } from "@/types/recruiter"
import { browserStorage, usePersistHydrated } from "./hydration"

type MemberState = {
  reports: SpamReport[]
  notifyUnlocks: boolean
  /** Preview only: show the member area with no recruiter activity */
  demoNoActivity: boolean

  report: (r: Omit<SpamReport, "id" | "candidateId" | "at" | "status">) => void
  setNotifyUnlocks: (on: boolean) => void
  setDemoNoActivity: (on: boolean) => void
  reset: () => void
}

const initial = { reports: [], notifyUnlocks: true, demoNoActivity: false }

export const useMemberStore = create<MemberState>()(
  persist(
    (set) => ({
      ...initial,
      report: (r) =>
        set((s) => ({
          reports: [
            ...s.reports,
            { ...r, id: `rep-${s.reports.length + 1}`, candidateId: "me", at: new Date().toISOString(), status: "open" },
          ],
        })),
      setNotifyUnlocks: (notifyUnlocks) => set({ notifyUnlocks }),
      setDemoNoActivity: (demoNoActivity) => set({ demoNoActivity }),
      reset: () => set(initial),
    }),
    {
      name: "invonly-member",
      version: 1,
      storage: browserStorage(),
      skipHydration: true,
      partialize: ({ reports, notifyUnlocks, demoNoActivity }) => ({ reports, notifyUnlocks, demoNoActivity }),
    }
  )
)

export const useMemberHydrated = () => usePersistHydrated(useMemberStore.persist)
