"use client"

import type { Me } from "@/lib/account/types"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { useMemberStore } from "@/lib/store/member"

const recruiterStatus = { pending_verification: "pending", verified: "verified", rejected: "declined" } as const

/** Copy what the database knows into the page’s stores. The database wins. */
export function applyMe(me: Me) {
  const c = me.candidate
  if (c) {
    useJoinStore.getState().loadFromServer({
      account: { name: c.name, email: c.email, phone: c.phone },
      leadId: c.leadId,
      path: c.path,
      answers: c.answers,
    })
    useOnboardingStore.getState().loadFromServer({ profile: c.profile, completed: c.completedSteps, submittedAt: c.submittedAt })
    useReviewStore.getState().loadFromServer({
      verification: c.verification,
      decision: c.decision,
      decidedAt: c.decidedAt,
      memberNo: c.memberNo,
      decisionNote: c.decisionNote,
    })
  }
  const r = me.recruiter
  if (r) {
    useRecruiterStore.getState().loadFromServer({
      account: { name: r.name, title: r.title, email: r.email, hiresFor: r.hiresFor },
      company: r.company,
      verification: recruiterStatus[r.status],
      submittedAt: r.submittedAt,
      leadId: r.leadId,
      decisionNote: r.decisionNote,
    })
  }
}

/** Forget everything kept in this browser (sign-out, or a different person signing in) */
export function clearLocalData() {
  useJoinStore.getState().reset()
  useOnboardingStore.getState().reset()
  useReviewStore.getState().reset()
  useRecruiterStore.getState().reset()
  useMemberStore.getState().reset()
}
