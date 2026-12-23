"use client"

import * as React from "react"
import { getMe } from "@/app/_actions/account"
import { applyMe } from "@/lib/account/apply"
import { useAccountStore } from "@/lib/store/account"
import { useJoinStore } from "@/lib/store/join"
import { useOnboardingStore } from "@/lib/store/onboarding"
import { useReviewStore } from "@/lib/store/review"
import { useRecruiterStore } from "@/lib/store/recruiter"
import { useMemberStore } from "@/lib/store/member"
import { signedOut } from "@/lib/account/types"
import { toast } from "sonner"
import { applyToJob } from "@/app/_actions/jobs"
import { takePendingJob } from "@/lib/pending-job"
import type { Me } from "@/lib/account/types"

/** Someone chose a job before they had an account: send the application now */
async function applyPendingJob(me: Me) {
  if (!me.candidate) return
  const slug = takePendingJob()
  if (!slug) return
  const res = await applyToJob(slug)
  if (!res.ok) return toast(res.error)
  toast.success(
    res.already
      ? "You’ve already applied to that job."
      : res.visible
        ? "Applied. The recruiter can see your application now."
        : "Applied. The recruiter will see it as soon as we accept your profile."
  )
}

/** "?hi=back" after signing in someone who already had an account: say so once, then tidy the URL */
function welcomeBack() {
  const url = new URL(window.location.href)
  if (url.searchParams.get("hi") !== "back") return
  url.searchParams.delete("hi")
  window.history.replaceState(window.history.state, "", url.pathname + (url.search || "") + url.hash)
  toast.success("Welcome back. You already have an account, so we’ve signed you in.")
}

/** Loads the signed-in account once per visit, after the saved browser data. */
export function AccountSync() {
  React.useEffect(() => {
    welcomeBack()
    let cancelled = false
    async function run() {
      const stores = [useJoinStore, useOnboardingStore, useReviewStore, useRecruiterStore, useMemberStore]
      await Promise.all(stores.map((s) => (s.persist.hasHydrated() ? undefined : s.persist.rehydrate())))
      // No one signed in on this browser: nothing to load
      if (!document.cookie.split("; ").some((c) => c.startsWith("io_auth="))) {
        useAccountStore.getState().setMe(signedOut("demo"))
        return
      }
      try {
        const me = await getMe()
        if (cancelled) return
        if (me.signedIn) applyMe(me)
        useAccountStore.getState().setMe(me)
        if (me.signedIn && me.mode === "live") void applyPendingJob(me)
      } catch {
        if (!cancelled) useAccountStore.getState().setMe(signedOut("demo"))
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])
  return null
}
