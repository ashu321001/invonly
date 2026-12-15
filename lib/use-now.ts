"use client"

import * as React from "react"

/**
 * The current time, ticking every `intervalMs`. Null during server render and
 * hydration, so time-based text never causes a hydration mismatch.
 */
export function useNow(intervalMs = 30_000): Date | null {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const id = window.setInterval(onChange, intervalMs)
      return () => window.clearInterval(id)
    },
    [intervalMs]
  )
  // Rounded so the snapshot is stable between ticks
  const getSnapshot = React.useCallback(() => Math.floor(Date.now() / intervalMs) * intervalMs, [intervalMs])
  const ms = React.useSyncExternalStore(subscribe, getSnapshot, () => null)
  return React.useMemo(() => (ms === null ? null : new Date(ms)), [ms])
}
