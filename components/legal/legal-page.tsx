import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"

export const CONTACT_EMAIL = "hello@invonly.in"
export const LAST_UPDATED = "17 December 2026"

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[46rem] flex-1 page-x pt-12 pb-20 md:pt-16">
        <p className="text-sm font-semibold text-lime">Last updated {LAST_UPDATED}</p>
        <h1 className="mt-2 font-display text-h1">{title}</h1>
        <p className="mt-4 text-lede text-fg-soft">{intro}</p>
        <div className="legal mt-10 grid gap-8">{children}</div>
      </main>
      <SiteFooter />
    </>
  )
}

export function Clause({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 text-[0.9375rem] leading-relaxed text-fg-soft [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-fg [&_ul]:grid [&_ul]:gap-1.5">
      <h2 className="font-display text-h3 text-fg">{title}</h2>
      {children}
    </section>
  )
}
