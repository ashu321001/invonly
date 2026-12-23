"use client"

import * as React from "react"
import { ME, sampleActivity } from "@/data/activity"
import { activityStats, unlockRows } from "@/lib/member"
import { useMemberStore } from "@/lib/store/member"
import { useAccountStore } from "@/lib/store/account"
import { ME_RECRUITER, useRecruiterStore } from "@/lib/store/recruiter"
import type { Company, Recruiter, Unlock } from "@/types/recruiter"
import { myUnlocks, type MyUnlock } from "@/app/_actions/recruit"

/** Real unlocks for a signed-in member, loaded once per visit */
function useRealUnlocks(enabled: boolean): MyUnlock[] {
  const [rows, setRows] = React.useState<MyUnlock[]>([])
  React.useEffect(() => {
    if (!enabled) return
    let cancelled = false
    myUnlocks()
      .then((r) => !cancelled && r.ok && setRows(r.unlocks))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [enabled])
  return rows
}

const realCompany = (name: string): Company => ({ id: `co-${name.toLowerCase()}`, name, domain: "", sector: "", stage: "growth", stageLabel: "", size: "" })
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
  const real_ = useRealUnlocks(real)
  return React.useMemo(() => {
    if (real) {
      const unlocks: Unlock[] = real_.map((u) => ({ id: u.id, candidateId: ME, recruiterId: `rr-${u.id}`, companyId: realCompany(u.company).id, at: u.at, credits: 1 }))
      const recruiters: Recruiter[] = real_.map((u) => ({
        id: `rr-${u.id}`,
        name: u.recruiter,
        title: u.title,
        companyId: realCompany(u.company).id,
        verification: { status: "verified", method: "work-email" },
      }))
      return {
        now,
        unlocks: unlockRows(unlocks, { companies: real_.map((u) => realCompany(u.company)), recruiters }),
        views: [],
        stats: activityStats(unlocks, [], now),
      }
    }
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
  }, [now, empty, real, real_, r.verification, r.company, r.account, r.unlocks, r.views])
}
