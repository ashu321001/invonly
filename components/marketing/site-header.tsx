import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { SignInButton } from "./sign-in-button"

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-page items-center justify-between page-x py-5">
      <Link href="/" className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
        <Wordmark />
      </Link>
      <SignInButton />
    </header>
  )
}
