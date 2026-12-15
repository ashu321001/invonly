"use client"

import { toast } from "sonner"
import { Button } from "@/components/ui/button"

/** Member sign-in arrives with the member area; until then, say so politely. */
export function SignInButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => toast("Member sign-in opens with the member area. It’s coming soon.")}
    >
      Member sign in
    </Button>
  )
}
