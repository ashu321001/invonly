"use client"

import * as React from "react"
import { sampleActivity } from "@/data/activity"
import { activityStats, unlockRows } from "@/lib/member"
import { useMemberStore } from "@/lib/store/member"
import { useMemberNow } from "./member-frame"

/** Recruiter activity on the member's profile (sample data in Phase 1). */
export function useActivity() {
  const now = useMemberNow()
  const empty = useMemberStore((s) => s.demoNoActivity)
  return React.useMemo(() => {
    const { unlocks, views } = empty ? { unlocks: [], views: [] } : sampleActivity(now)
    return { now, unlocks: unlockRows(unlocks), views, stats: activityStats(unlocks, views, now) }
  }, [now, empty])
}
