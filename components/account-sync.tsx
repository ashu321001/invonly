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

/** Loads the signed-in account once per visit, after the saved browser data. */
export function AccountSync() {
  React.useEffect(() => {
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
