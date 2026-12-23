"use client"

import * as React from "react"
import { samplePool } from "@/data/pool"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { useLiveRecruiter } from "@/lib/store/recruiter-live"
import type { CandidateRecord } from "@/types/candidate"

/**
 * The pool a recruiter searches: the sample members, plus the candidate you
 * built on the candidate side of this preview once they're accepted. That
 * links both sides: unlock them here and they see it; block this company
 * there and they disappear here.
 */
export function usePool(now: Date): CandidateRecord[] {
  const live = useRecruiterStore((s) => s.live)
  const livePool = useLiveRecruiter((s) => s.pool)
  const demo = useDemoPool(now)
  return live ? livePool : demo
}

function useDemoPool(now: Date): CandidateRecord[] {
  const profile = useOnboardingStore()
  const account = useJoinStore((s) => s.account)
  const { decision, verification, memberNo, decidedAt } = useReviewStore()

  return React.useMemo(() => {
    const pool = samplePool(now)
    if (decision !== "accepted" || !account) return pool
    const me: CandidateRecord = {
      id: "me",
      name: account.name,
      contact: { email: account.email, phone: account.phone },
      memberNo: memberNo ?? 128,
      status: "accepted",
      profile: {
        cv: profile.cv,
        employment: profile.employment,
        pay: profile.pay,
        preferences: profile.preferences,
        expectations: profile.expectations,
        education: profile.education,
        privacy: profile.privacy,
      },
      verification: verification ?? undefined,
      searchable: profile.searchable,
      preferencesUpdatedAt: profile.preferencesUpdatedAt ?? now.toISOString(),
      joinedAt: decidedAt ?? now.toISOString(),
    }
    return [me, ...pool]
  }, [now, decision, account, verification, memberNo, decidedAt, profile])
}
