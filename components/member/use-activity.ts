"use client"

import * as React from "react"
import { ME, sampleActivity } from "@/data/activity"
import { activityStats, unlockRows } from "@/lib/member"
import { useMemberStore } from "@/lib/store/member"
import { useAccountStore } from "@/lib/store/account"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"
import type { Recruiter } from "@/types/recruiter"
import { useMemberNow } from "./member-frame"

/**
 * Recruiter activity on the member's profile: sample data, plus anything done
 * on the recruiter side of this preview (unlocks and profile views of "me").
 */
export function useActivity() {
  const now = useMemberNow()
  // Real, signed-in members see only real activity; samples are for the demo
  const real = useAccountStore((s) => s.me?.mode === "live" && s.me.signedIn)
  const empty = useMemberStore((s) => s.demoNoActivity) || real
  const r = useRecruiterStore()
  return React.useMemo(() => {
    const sample = empty ? { unlocks: [], views: [] } : sampleActivity(now)
    const mine = r.verification === "verified" && r.company && r.account
    const liveUnlocks = mine ? r.unlocks.filter((u) => u.candidateId === ME) : []
    const liveViews = mine ? r.views.filter((v) => v.candidateId === ME) : []
    const unlocks = [...liveUnlocks, ...sample.unlocks]
    const views = [...liveViews, ...sample.views]
    const me: Recruiter[] = mine
      ? [{ id: ME_RECRUITER, name: r.account!.name, title: r.account!.title, companyId: r.company!.id, verification: { status: "verified", method: "work-email" } }]
      : []
    return {
      now,
      unlocks: unlockRows(unlocks, { companies: r.company ? [r.company] : [], recruiters: me }),
      views,
      stats: activityStats(unlocks, views, now),
    }
  }, [now, empty, r.verification, r.company, r.account, r.unlocks, r.views])
}
