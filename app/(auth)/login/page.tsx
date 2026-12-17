import type { Metadata } from "next"
import { LoginForm } from "./_components/login-form"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to InvOnly with a one-time code sent to your email.",
  robots: { index: false, follow: true },
}

export default function LoginPage() {
  return <LoginForm />
}
