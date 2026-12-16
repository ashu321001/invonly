import type { Metadata } from "next"
import { UnsubscribeForm } from "./unsubscribe-form"

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } }

export default function UnsubscribePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center page-x py-16">
      <UnsubscribeForm />
    </main>
  )
}
