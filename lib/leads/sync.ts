"use client"

import * as React from "react"
import { markCandidateVerified, syncCandidateProfile } from "@/app/_actions/leads"
import { profileSnapshot, quietly, readSource } from "@/lib/leads/client"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"

/** Send the current onboarding answers to this person’s lead record, if they have one. */
export function syncProfile(step: string, submitted = false) {
  const join = useJoinStore.getState()
  const leadId = join.leadId
  if (!leadId) return // demo data, or signed up before lead capture existed
  const s = useOnboardingStore.getState()
  // Basic details ride along, so a lead whose first save failed is rebuilt
  const lead = join.account
    ? {
        name: join.account.name,
        email: join.account.email,
        phone: join.account.phone,
        path: join.path,
        inviteCode: join.invite?.code,
        answers: { ...join.answers },
        source: readSource(),
      }
    : undefined
  quietly(() =>
    syncCandidateProfile({ leadId, lead, step, completedSteps: s.completed, profile: profileSnapshot(s) }, submitted)
  )
}

export function syncVerified(email: string, kind: "work" | "college") {
  const leadId = useJoinStore.getState().leadId
  if (!leadId) return
  quietly(() => markCandidateVerified({ leadId, email, kind }))
}

/**
 * Save settings changed outside onboarding (search visibility, confirming
 * preferences, privacy and blocked companies) shortly after they change.
 */
export function useSyncSettings() {
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const unsub = useOnboardingStore.subscribe((s, prev) => {
      if (
        s.searchable === prev.searchable &&
        s.preferencesUpdatedAt === prev.preferencesUpdatedAt &&
        s.privacy === prev.privacy &&
        s.preferences === prev.preferences
      )
        return
      clearTimeout(timer)
      timer = setTimeout(() => syncProfile("settings"), 800)
    })
    return () => {
      clearTimeout(timer)
      unsub()
    }
  }, [])
}
