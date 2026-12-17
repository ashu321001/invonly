import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CheckIcon,
  EyeOffIcon,
  HandshakeIcon,
  MessageSquareOffIcon,
  ScanSearchIcon,
  ShieldCheckIcon,
  UnlockIcon,
  UsersIcon,
} from "lucide-react"
import { SiteFooter } from "@/components/marketing/site-footer"
import { HireHeader } from "@/components/recruiter/hire-header"
import { SearchPreview } from "@/components/recruiter/search-preview"
import { Button } from "@/components/ui/button"
import { creditPacks, formatRupees, plans } from "@/data/plans"

const hireDescription =
  "Verified top talent who actually want your role. Search a reviewed, work-verified talent pool free, and pay only to unlock contact details."

export const metadata: Metadata = {
  title: "Hire verified talent who want your role",
  description: hireDescription,
  alternates: { canonical: "/hire" },
  openGraph: { title: "InvOnly for recruiters · Verified talent who want your role", description: hireDescription, url: "/hire" },
  twitter: { card: "summary_large_image", title: "InvOnly for recruiters", description: hireDescription },
}

const proof = [
  { icon: BadgeCheckIcon, title: "Every profile reviewed", body: "A person reads each profile and checks the work before it joins the pool." },
  { icon: ShieldCheckIcon, title: "Work-email verified", body: "Candidates confirm where they work. No scraped or stale CVs." },
  { icon: HandshakeIcon, title: "Matched both ways", body: "People appear only when your role, budget and location fit what they asked for." },
  { icon: UnlockIcon, title: "Pay only to unlock", body: "Search and read profiles free. One credit reveals email, phone and CV." },
]

const steps = [
  { title: "Request early access", body: "Apply with your company email. We verify every company by hand, usually within 24 hours." },
  { title: "Search free", body: "Filter by role, skills, experience, budget, notice and location, in India or abroad." },
  { title: "Unlock who fits", body: "One credit reveals contact details and the CV. The candidate sees that you unlocked them." },
  { title: "Track to hire", body: "Move people through your pipeline with private notes, shared with your team." },
]

const faqs = [
  {
    q: "Why are these candidates more likely to reply?",
    a: "They chose to be found, told us what they want and keep it current. You only see people whose wishes your role meets, so your first message isn’t a cold one.",
  },
  {
    q: "What do I see before I unlock?",
    a: "The full working profile: name, role, current company, experience, skills, notice period, locations, verified badges, and the expected pay band when the candidate shows it. Email, phone and CV unlock with a credit.",
  },
  {
    q: "What is early access?",
    a: "We’re opening the pool to a small number of verified hiring teams first, so candidates get real roles and no spam. Request access, and we’ll verify your company and let you in as places open.",
  },
  {
    q: "Can I search without a plan?",
    a: "Yes. Once your company is verified you can search and read profiles for free. You need a plan or a credit pack only to unlock contact details.",
  },
  {
    q: "What if I unlock the same person twice?",
    a: "Unlocking someone again within 12 months is free, and everyone on your team sees who has already been unlocked.",
  },
  {
    q: "Are there rules?",
    a: "Yes. No mass or copy-paste messages, real roles only, and never ask a candidate for money. Candidates can report misuse, and recruiters who break the rules lose access.",
  },
]

export default function HirePage() {
  return (
    <>
      <HireHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]" />
          <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-lime/10 blur-[120px]" />
          <div className="relative mx-auto grid w-full max-w-page gap-12 page-x pt-14 pb-20 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-white/[0.03] py-1 pr-3 pl-1 text-sm text-fg-soft">
                <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-semibold text-on-lime">Early access</span>
                Now onboarding hiring teams
              </p>
              <h1 className="mt-6 font-display text-display">
                Verified top talent who <span className="text-lime">actually want</span> your role.
              </h1>
              <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-fg-soft md:text-lg">
                A reviewed, work-verified pool of professionals, in India and abroad. Search and read
                profiles free. Unlock contact details only for the people who fit.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/hire/sign-up">
                    Request early access <ArrowRightIcon />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#pricing">See pricing</a>
                </Button>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
                {["Free to search", "1 credit per unlock", "Re-unlocks free for 12 months"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <CheckIcon aria-hidden className="size-4 text-lime" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <SearchPreview />
          </div>
        </section>

        {/* Proof */}
        <section aria-labelledby="why" className="border-y border-hairline bg-surface/40">
          <div className="mx-auto w-full max-w-page page-x py-16">
            <h2 id="why" className="sr-only">
              Why InvOnly
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {proof.map(({ icon: Icon, title, body }) => (
                <li key={title} className="panel rounded-2xl p-5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-lime/10">
                    <Icon aria-hidden className="size-5 text-lime" />
                  </span>
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how" aria-labelledby="how-h" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-page page-x py-20">
            <p className="text-sm font-semibold text-lime">How it works</p>
            <h2 id="how-h" className="mt-2 max-w-2xl font-display text-h1">From search to hire, without the cold outreach.</h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="panel rounded-2xl p-5">
                  <span className="font-mono text-sm text-lime">0{i + 1}</span>
                  <h3 className="mt-3 font-display text-xl tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Two-way + rules */}
        <section aria-labelledby="fair" className="border-y border-hairline bg-surface/40">
          <div className="mx-auto grid w-full max-w-page gap-4 page-x py-20 lg:grid-cols-3">
            <div className="lg:pr-6">
              <p className="text-sm font-semibold text-lime">Built on trust</p>
              <h2 id="fair" className="mt-2 font-display text-h2">Candidates stay because it’s fair to them.</h2>
              <p className="mt-3 leading-relaxed text-fg-soft">
                That’s what keeps the pool fresh, and why the people in it answer.
              </p>
            </div>
            {[
              { icon: ScanSearchIcon, title: "They see every unlock", body: "Your company name, your name and the date. Be the recruiter they’re glad to hear from." },
              { icon: EyeOffIcon, title: "Blocks are respected", body: "Candidates can block companies, including their current employer. Blocked companies never see them." },
              { icon: MessageSquareOffIcon, title: "No spam, ever", body: "No mass messages, real roles only, and never ask for money. Reports are reviewed and cost access." },
              { icon: UsersIcon, title: "Shared with your team", body: "One pipeline per company, so two recruiters never unlock or message the same person twice." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="panel rounded-2xl p-5">
                <Icon aria-hidden className="size-5 text-lime" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" aria-labelledby="pricing-h" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-page page-x py-20">
            <p className="text-sm font-semibold text-lime">Pricing</p>
            <h2 id="pricing-h" className="mt-2 font-display text-h1">Search free. Pay to unlock.</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-fg-soft">
              A plan gives your team monthly credits. One credit unlocks one person’s email, phone and CV.
            </p>
            <ul className="mt-10 grid gap-4 lg:grid-cols-3">
              {plans.map((p) => (
                <li
                  key={p.id}
                  className={`panel relative flex flex-col rounded-[22px] p-6 ${p.id === "growth" ? "border-lime/50 shadow-glow" : ""}`}
                >
                  {p.id === "growth" && (
                    <span className="absolute -top-3 left-6 rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold text-on-lime">
                      Most teams
                    </span>
                  )}
                  <h3 className="font-display text-2xl tracking-[-0.03em]">{p.name}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{p.blurb}</p>
                  <p className="mt-6 font-display text-h1 tracking-[-0.04em]">
                    {p.price ? formatRupees(p.price) : "Let’s talk"}
                    {p.price && <span className="text-base font-normal text-fg-muted"> / month</span>}
                  </p>
                  <ul className="mt-6 grid flex-1 gap-2.5 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-fg-soft">
                        <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="mt-8" variant={p.id === "growth" ? "default" : "outline"}>
                    <Link href="/hire/sign-up">{p.price ? "Request early access" : "Contact us"}</Link>
                  </Button>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-fg-muted">
              Need more? Credit packs:{" "}
              {creditPacks.map((c, i) => (
                <span key={c.credits}>
                  {i > 0 && " · "}
                  <span className="text-fg-soft">
                    {c.credits} credits for {formatRupees(c.price)}
                  </span>
                </span>
              ))}
              . Prices exclude GST.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-h" className="scroll-mt-20 border-t border-hairline">
          <div className="mx-auto grid w-full max-w-page gap-10 page-x py-20 lg:grid-cols-[1fr_2fr]">
            <h2 id="faq-h" className="font-display text-h1">Questions</h2>
            <div className="grid gap-3">
              {faqs.map((f) => (
                <details key={f.q} className="group panel rounded-2xl px-5 py-4 open:pb-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold outline-none [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="text-xl text-lime transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-fg-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto w-full max-w-page page-x pb-24">
          <div className="panel relative overflow-hidden rounded-[28px] px-6 py-14 text-center sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgb(200_242_92/0.14),transparent)]" />
            <h2 className="relative font-display text-h1">Meet people who want the role.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-fg-soft">We’re letting hiring teams in a few at a time. Verification takes about a day, and searching is free from then on.</p>
            <Button asChild size="lg" className="relative mt-8">
              <Link href="/hire/sign-up">
                Request early access <ArrowRightIcon />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
