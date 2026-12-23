"use client"

import { create } from "zustand"
import { recruiterLive } from "@/app/_actions/recruit"
import { useRecruiterStore } from "@/lib/store/recruiter"
import type { CandidateRecord } from "@/types/candidate"

/**
 * The real pool for a verified recruiter on the live site, loaded from the
 * server on each visit (never saved in the browser: it holds other people’s
 * details).
 */
type LiveState = {
  status: "idle" | "loading" | "ready" | "error"
  pool: CandidateRecord[]
  applied: string[]
  load: () => Promise<void>
  setContact: (id: string, contact: { email: string; phone: string }) => void
}

export const useLiveRecruiter = create<LiveState>()((set, get) => ({
  status: "idle",
  pool: [],
  applied: [],
  load: async () => {
    if (get().status === "loading") return
    set({ status: get().status === "ready" ? "ready" : "loading" })
    try {
      const res = await recruiterLive()
      if (!res.ok) return set({ status: "error" })
      useRecruiterStore.getState().loadLive({ credits: res.credits, unlocks: res.unlocks })
      set({ status: "ready", pool: res.pool, applied: res.applied })
    } catch {
      set({ status: "error" })
    }
  },
  setContact: (id, contact) => set((s) => ({ pool: s.pool.map((c) => (c.id === id ? { ...c, contact } : c)) })),
}))
