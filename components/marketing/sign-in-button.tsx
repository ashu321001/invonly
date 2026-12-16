import Link from "next/link"
import { Button } from "@/components/ui/button"

/** Members go to their dashboard; anyone else sees the members-only notice there. */
export function SignInButton() {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link href="/home">Sign in</Link>
    </Button>
  )
}
