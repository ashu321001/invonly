"use client"

import * as React from "react"
import { captureSource } from "@/lib/leads/client"

/** Records first-visit attribution (UTM tags, referring site, landing page). */
export function LeadSource() {
  React.useEffect(() => captureSource(), [])
  return null
}
