import Link from "next/link"
import { Button } from "@/components/ui/button"

export function SignInButton() {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link href="/login">Sign in</Link>
    </Button>
  )
}
