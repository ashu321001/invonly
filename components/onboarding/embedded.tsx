"use client"

import * as React from "react"

/**
 * When an onboarding step is rendered inside a side panel (editing one
 * section from the member profile), the step saves and closes the panel
 * instead of moving on to the next screen.
 */
export type Embedded = { onDone: () => void; onCancel: () => void }

export const EmbeddedStepContext = React.createContext<Embedded | null>(null)

export const useEmbedded = () => React.useContext(EmbeddedStepContext)
