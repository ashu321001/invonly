"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { StepId } from "@/lib/onboarding/steps"
import type { EligibilityAnswers } from "@/types"
import type { Profile, SectionKey } from "@/types/profile"
import { browserStorage, usePersistHydrated } from "./hydration"

export const emptyProfile: Profile = {
  cv: null,
  employment: { company: "", title: "" },
  pay: { servingNotice: false },
  preferences: { roles: [], cities: [], stages: [] },
  expectations: { reasons: [], note: "" },
  education: { college: "", skills: [], proof: [] },
  privacy: { blocked: [], hidePay: true, consentReview: false, consentShare: false },
}

type OnboardingState = Profile & {
  completed: StepId[]
  cvSkipped: boolean
  seeded: boolean
  lastSavedAt: number | null
  submittedAt: string | null

  update: <K extends SectionKey>(key: K, patch: Partial<Profile[K]>) => void
  setCv: (cv: Profile["cv"]) => void
  skipCv: () => void
  /** Fill only fields that are still empty, from a parsed CV */
  prefill: (data: { employment?: Partial<Profile["employment"]>; education?: Partial<Profile["education"]> }) => void
  /** Carry answers over from the join flow, once */
  seedFromJoin: (answers: EligibilityAnswers) => void
  complete: (step: StepId) => void
  submit: () => void
  reset: () => void
}

const isEmpty = (v: unknown) =>
  v === undefined || v === "" || (Array.isArray(v) && v.length === 0)

function fillEmpty<T extends object>(current: T, incoming: Partial<T> | undefined): T {
  if (!incoming) return current
  const out = { ...current }
  for (const [k, v] of Object.entries(incoming)) {
    if (isEmpty(out[k as keyof T])) out[k as keyof T] = v as T[keyof T]
  }
  return out
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...emptyProfile,
      completed: [],
      cvSkipped: false,
      seeded: false,
      lastSavedAt: null,
      submittedAt: null,

      update: (key, patch) =>
        set((s) => ({ [key]: { ...s[key], ...patch }, lastSavedAt: Date.now() }) as Partial<OnboardingState>),
      setCv: (cv) => set({ cv, cvSkipped: false, lastSavedAt: Date.now() }),
      skipCv: () => set({ cvSkipped: true, lastSavedAt: Date.now() }),
      prefill: (data) =>
        set((s) => ({
          employment: fillEmpty(s.employment, data.employment),
          education: fillEmpty(s.education, data.education),
          lastSavedAt: Date.now(),
        })),
      seedFromJoin: (a) =>
        set((s) => {
          if (s.seeded) return {}
          const fn = a.discipline && a.discipline !== "other" ? a.discipline : undefined
          const cities =
            a.city === "bengaluru"
              ? ["Bengaluru"]
              : a.city === "gurgaon"
                ? ["Gurgaon"]
                : a.city === "either"
                  ? ["Bengaluru", "Gurgaon"]
                  : []
          return {
            seeded: true,
            employment: { ...s.employment, function: s.employment.function ?? fn },
            preferences: {
              ...s.preferences,
              cities: s.preferences.cities.length ? s.preferences.cities : cities,
            },
          }
        }),
      complete: (step) =>
        set((s) => ({
          completed: s.completed.includes(step) ? s.completed : [...s.completed, step],
        })),
      submit: () => set({ submittedAt: new Date().toISOString() }),
      reset: () =>
        set({ ...emptyProfile, completed: [], cvSkipped: false, seeded: false, lastSavedAt: null, submittedAt: null }),
    }),
    {
      name: "invonly-onboarding",
      version: 1,
      storage: browserStorage(),
      skipHydration: true,
      // Persist data only, not actions
      partialize: (s) =>
        Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function")) as Partial<OnboardingState>,
    }
  )
)

export const useOnboardingHydrated = () => usePersistHydrated(useOnboardingStore.persist)
