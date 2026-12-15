"use client"

import * as React from "react"
import { createJSONStorage, type StateStorage } from "zustand/middleware"

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

/**
 * localStorage in the browser, a no-op on the server. (Returning nothing on
 * the server would make zustand drop the persist API altogether.)
 */
export const browserStorage = <S,>() =>
  createJSONStorage<S>(() => (typeof window === "undefined" ? noopStorage : window.localStorage))

type PersistApi = {
  hasHydrated: () => boolean
  rehydrate: () => Promise<void> | void
  onFinishHydration: (fn: () => void) => () => void
}

/**
 * For zustand stores persisted with `skipHydration: true`: loads saved state
 * after mount (so server and first client render match) and reports when ready.
 */
export function usePersistHydrated(persist: PersistApi): boolean {
  const hydrated = React.useSyncExternalStore(
    persist.onFinishHydration,
    persist.hasHydrated,
    () => false
  )
  React.useEffect(() => {
    if (!persist.hasHydrated()) void persist.rehydrate()
  }, [persist])
  return hydrated
}
