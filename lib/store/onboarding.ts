"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { ALL_STEP_IDS, type StepId } from "@/lib/onboarding/steps"
import type { EligibilityAnswers } from "@/types"
import type { Profile, SectionKey } from "@/types/profile"
import { browserStorage, usePersistHydrated } from "./hydration"
import { REMOTE_ANYWHERE } from "@/data/locations"

export const emptyProfile: Profile = {
  cv: null,
  employment: { company: "", title: "" },
  pay: { servingNotice: false },
  preferences: { roles: [], cities: [], stages: [] },
  expectations: { reasons: [], note: "" },
  education: { college: "", skills: [], proof: [] },
  privacy: { blocked: [], showPayBand: false, consentReview: false, consentShare: false },
}

/** Sections whose changes count as "preferences confirmed" for freshness. */
const FRESHNESS_SECTIONS: SectionKey[] = ["preferences", "expectations"]

type OnboardingState = Profile & {
  completed: StepId[]
  cvSkipped: boolean
  seeded: boolean
  lastSavedAt: number | null
  submittedAt: string | null
  /** ISO time preferences, pay expectations or cities were last set or confirmed */
  preferencesUpdatedAt: string | null
  /** False hides the member from all recruiter search */
  searchable: boolean
  /** Set when a member edits one section from their profile; Continue returns here */
  returnTo: string | null
  setReturnTo: (href: string | null) => void

  /** One-tap "still looking": confirms preferences without changing them */
  confirmPreferences: () => void
  setSearchable: (searchable: boolean) => void

  update: <K extends SectionKey>(key: K, patch: Partial<Profile[K]>) => void
  setCv: (cv: Profile["cv"]) => void
  skipCv: () => void
  /** Fill only fields that are still empty, from a parsed CV */
  prefill: (data: { employment?: Partial<Profile["employment"]>; education?: Partial<Profile["education"]> }) => void
  /** Carry answers over from the join flow, once */
  seedFromJoin: (answers: EligibilityAnswers) => void
  complete: (step: StepId) => void
  submit: () => void
  /** Preview only: load a complete profile, submitted `hoursAgo` hours ago */
  loadSample: (profile: Profile, hoursAgo: number) => void
  /** Signed in: replace local answers with what the database has */
  loadFromServer: (data: { profile: Record<string, unknown> | null; completed: string[]; submittedAt: string | null }) => void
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
      preferencesUpdatedAt: null,
      searchable: true,
      returnTo: null,
      setReturnTo: (returnTo) => set({ returnTo }),

      update: (key, patch) =>
        set(
          (s) =>
            ({
              [key]: { ...s[key], ...patch },
              lastSavedAt: Date.now(),
              ...(FRESHNESS_SECTIONS.includes(key) ? { preferencesUpdatedAt: new Date().toISOString() } : {}),
            }) as Partial<OnboardingState>
        ),
      confirmPreferences: () => set({ preferencesUpdatedAt: new Date().toISOString() }),
      setSearchable: (searchable) => set({ searchable }),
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
          const cities = a.location === "both" ? [REMOTE_ANYWHERE] : []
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
        set((s) => {
          const completed = s.completed.includes(step) ? s.completed : [...s.completed, step]
          // Your current employer is blocked by default whenever you save your job
          const employer = s.employment.company.trim()
          if ((step !== "employment" && step !== "work") || !employer) return { completed }
          if (s.privacy.blocked.some((b) => b.toLowerCase() === employer.toLowerCase())) return { completed }
          return { completed, privacy: { ...s.privacy, blocked: [employer, ...s.privacy.blocked] } }
        }),
      submit: () => set({ submittedAt: new Date().toISOString() }),
      loadSample: (profile, hoursAgo) =>
        set({
          ...profile,
          completed: [...ALL_STEP_IDS],
          cvSkipped: false,
          seeded: true,
          lastSavedAt: Date.now(),
          submittedAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
          preferencesUpdatedAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
          searchable: true,
        }),
      loadFromServer: ({ profile, completed, submittedAt }) =>
        set(() => {
          const p = (profile ?? {}) as Partial<Profile> & { searchable?: boolean; preferencesUpdatedAt?: string | null }
          const sections = Object.fromEntries(
            (Object.keys(emptyProfile) as (keyof Profile)[]).map((k) => [
              k,
              p[k] && typeof p[k] === "object" && k !== "cv" ? { ...(emptyProfile[k] as object), ...(p[k] as object) } : p[k] ?? emptyProfile[k],
            ])
          ) as Profile
          // Older accounts saved the old step names; map what still applies
          const mapped = completed.flatMap((c) => (c === "employment" ? ["employment", "work"] : c === "preferences" ? ["preferences", "goals"] : [c]))
          const done = Array.from(new Set(mapped)).filter((c): c is StepId => (ALL_STEP_IDS as string[]).includes(c))
          return {
            ...sections,
            completed: done,
            cvSkipped: !sections.cv && done.includes("cv"),
            seeded: true,
            lastSavedAt: Date.now(),
            submittedAt,
            preferencesUpdatedAt: p.preferencesUpdatedAt ?? submittedAt,
            searchable: p.searchable ?? true,
          }
        }),
      reset: () =>
        set({
          ...emptyProfile,
          completed: [],
          cvSkipped: false,
          seeded: false,
          lastSavedAt: null,
          submittedAt: null,
          preferencesUpdatedAt: null,
          searchable: true,
        }),
    }),
    {
      name: "invonly-onboarding",
      version: 2,
      // v1 -> v2: "hide pay until intro" became "show pay band before unlock"
      migrate: (persisted, version) => {
        const s = persisted as Record<string, unknown>
        if (version < 2) {
          const privacy = (s.privacy ?? {}) as Record<string, unknown>
          const { hidePay, ...rest } = privacy
          s.privacy = { ...rest, showPayBand: hidePay === false }
          s.preferencesUpdatedAt ??= null
          s.searchable ??= true
        }
        return s as unknown as OnboardingState
      },
      storage: browserStorage(),
      skipHydration: true,
      // Persist data only, not actions
      partialize: (s) =>
        Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function")) as Partial<OnboardingState>,
    }
  )
)

export const useOnboardingHydrated = () => usePersistHydrated(useOnboardingStore.persist)
