"use client"

import * as React from "react"
import { LogOutIcon } from "lucide-react"
import { signOut } from "@/app/_actions/account"
import { Button } from "@/components/ui/button"
import { clearLocalData } from "@/lib/account/apply"
import { useAccountStore } from "@/lib/store/account"

/** Signs out of the server session and clears this browser. Hidden when no one is signed in. */
export function SignOutButton({ className }: { className?: string }) {
  const signedIn = useAccountStore((s) => s.me?.signedIn)
  const [pending, setPending] = React.useState(false)
  if (!signedIn) return null
  return (
    <Button
      variant="outline"
      className={className}
      disabled={pending}
      onClick={async () => {
        setPending(true)
        await signOut().catch(() => {})
        clearLocalData()
        // A full reload resets every store and the signed-in state
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/")
      }}
    >
      <LogOutIcon /> {pending ? "Signing out…" : "Sign out"}
    </Button>
  )
}
