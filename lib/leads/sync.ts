"use client"

import { markCandidateVerified, syncCandidateProfile } from "@/app/_actions/leads"
import { profileSnapshot, quietly } from "@/lib/leads/client"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"

/** Send the current onboarding answers to this person’s lead record, if they have one. */
export function syncProfile(step: string, submitted = false) {
  const leadId = useJoinStore.getState().leadId
  if (!leadId) return // demo data, or signed up before lead capture existed
  const s = useOnboardingStore.getState()
  quietly(() =>
    syncCandidateProfile({ leadId, step, completedSteps: s.completed, profile: profileSnapshot(s) }, submitted)
  )
}

export function syncVerified(email: string, kind: "work" | "college") {
  const leadId = useJoinStore.getState().leadId
  if (!leadId) return
  quietly(() => markCandidateVerified({ leadId, email, kind }))
}
