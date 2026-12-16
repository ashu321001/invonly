"use client"

import * as React from "react"
import { create } from "zustand"
import type { Me } from "@/lib/account/types"

/**
 * The signed-in account, loaded from the server on each visit (not saved in
 * the browser). Pages that show personal data wait for it when the browser
 * says someone is signed in.
 */
type AccountState = {
  status: "loading" | "ready"
  me: Me | null
  setMe: (me: Me) => void
}

export const useAccountStore = create<AccountState>()((set) => ({
  status: "loading",
  me: null,
  setMe: (me) => set({ me, status: "ready" }),
}))

const HINT = "io_auth="

function hasSessionHint() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith(HINT))
}

const subscribe = () => () => {}

/** True once it’s safe to render personal data: no one is signed in, or their data has loaded. */
export function useAccountReady(): boolean {
  const hinted = React.useSyncExternalStore(subscribe, hasSessionHint, () => true)
  const status = useAccountStore((s) => s.status)
  return !hinted || status === "ready"
}
