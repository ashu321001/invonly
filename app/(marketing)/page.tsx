import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { AnonymousCard } from "@/components/brand/anonymous-card"
import { Eyebrow } from "@/components/brand/eyebrow"
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/fade-in"
import { Faq } from "@/components/marketing/faq"
import { HeroCard } from "@/components/marketing/hero-card"
import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"
import { Button } from "@/components/ui/button"
import { sampleCards } from "@/data/sample-candidates"

const audience = [
  {
    title: "Product and engineering",
    body: "Product managers, software engineers, data and ML engineers, and engineering managers.",
  },
  {
    title: "2 to 8 years in",
    body: "Past the first job, not yet in the corner office. The years when the right move matters most.",
  },
  {
    title: "Bengaluru and Gurgaon",
    body: "Where recruiters on InvOnly are hiring today. More cities will follow.",
  },
]

const steps = [
  {
    title: "Use an invite, or apply",
    body: "Three quick questions, then a short profile. About ten minutes, saved as you go.",
  },
  {
    title: "Verified and reviewed",
    body: "We confirm your work email, and a person reviews your profile, usually within 72 hours.",
  },
  {
    title: "Found by the right recruiters",
    body: "You appear only in searches that match your roles, cities, pay and notice. Never a bulk list.",
  },
  {
    title: "Every unlock, in the open",
    body: "See each company that unlocks your profile, and when. Block or report anyone, any time.",
  },
]

const promises = [
  {
    title: "Verified recruiters only",
    body: "Every recruiter confirms their company with us before they can search.",
  },
  {
    title: "You see every unlock",
    body: "The company, the recruiter and the date, the moment it happens.",
  },
  {
    title: "Block anyone",
    body: "Your employer, its group companies, anyone. They’ll never see you, not even anonymously.",
  },
]

function Ctas() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button asChild size="lg">
        <Link href="/join">I have an invite</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/join/eligibility">
          Request an invite <ArrowRightIcon />
        </Link>
      </Button>
    </div>
  )
}

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-page items-center gap-14 page-x pt-10 pb-20 md:pt-20 md:pb-32 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <FadeIn>
            <Eyebrow rule tone="accent">
              By invitation · Bengaluru &amp; Gurgaon
            </Eyebrow>
            <h1 className="mt-6 font-display text-display">
              Verified top talent who <em className="italic">actually want</em> your role.
            </h1>
            <p className="mt-6 max-w-prose text-lede text-ink-soft">
              InvOnly is a private pool of product and engineering people with 2 to 8 years’
              experience. Verified recruiters search it for roles that match what you want, down to
              pay, city and notice. You see every company that unlocks your profile.
            </p>
            <div className="mt-10">
              <Ctas />
            </div>
            <p className="mt-5 text-sm text-ink-muted">
              Free for members. You never pay for a job.
              <span className="mt-1 block">Hiring? Recruiter access opens soon.</span>
            </p>
          </FadeIn>
          <HeroCard card={sampleCards[0]} />
        </section>

        {/* Who it's for */}
        <section className="border-t border-line">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>Who it’s for</Eyebrow>
              <h2 className="mt-4 font-display text-h1">A small pool, on purpose.</h2>
            </FadeIn>
            <Stagger className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
              {audience.map((a, i) => (
                <StaggerItem key={a.title} className="border-t border-ink/15 pt-6">
                  <p className="font-display text-sm text-ink-muted tabular-nums">0{i + 1}</p>
                  <h3 className="mt-3 font-display text-h3">{a.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{a.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
            <FadeIn>
              <p className="mt-12 text-sm text-ink-muted">
                Every member is verified and reviewed by a person, usually within 72 hours.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* What recruiters see */}
        <section className="border-t border-line bg-bone/40">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>What recruiters see</Eyebrow>
              <h2 className="mt-4 font-display text-h1">Seen for your work, not your name.</h2>
              <p className="mt-5 text-lede text-ink-soft">
                Recruiters search anonymous cards. Your name, employer, college and CV stay hidden
                until a verified recruiter unlocks your profile, and you’ll see exactly who did.
              </p>
            </FadeIn>
            <Stagger className="mt-12 grid gap-4 lg:grid-cols-3">
              {sampleCards.map((c) => (
                <StaggerItem key={c.candidateId}>
                  <AnonymousCard card={c} className="h-full" />
                </StaggerItem>
              ))}
            </Stagger>
            <FadeIn>
              <p className="mt-6 text-sm text-ink-muted">
                Example members. Your pay band shows only if you choose to show it.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-line">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="mt-4 font-display text-h1">Found by the right people. Only them.</h2>
            </FadeIn>
            <Stagger className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((s, i) => (
                <StaggerItem key={s.title}>
                  <p className="font-display text-h2 text-oxblood tabular-nums">0{i + 1}</p>
                  <h3 className="mt-4 font-display text-h3">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* Promise */}
        <section className="bg-ink text-ivory">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-3xl">
              <Eyebrow tone="ivory">Our promise to members</Eyebrow>
              <h2 className="mt-5 font-display text-display">
                You never pay <em className="italic">for a job.</em>
              </h2>
              <p className="mt-6 max-w-prose text-lede text-ivory/70">
                Not to join, not for a premium tier, not when you’re hired. Recruiters pay to search,
                so the pool stays small, current and worth their time.
              </p>
            </FadeIn>
            <Stagger className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
              {promises.map((p) => (
                <StaggerItem key={p.title} className="border-t border-ivory/15 pt-6">
                  <h3 className="font-display text-h3">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-ivory/65">{p.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <div className="mx-auto grid w-full max-w-page gap-10 page-x py-20 md:grid-cols-[1fr_1.6fr] md:gap-16 md:py-32">
            <FadeIn>
              <Eyebrow>Questions</Eyebrow>
              <h2 className="mt-4 font-display text-h1">Asked, and answered.</h2>
            </FadeIn>
            <FadeIn delay={0.1}>
              <Faq />
            </FadeIn>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-line bg-bone/40">
          <FadeIn className="mx-auto flex w-full max-w-page flex-col items-start gap-8 page-x py-20 md:flex-row md:items-end md:justify-between md:py-28">
            <div className="max-w-prose">
              <h2 className="font-display text-h1">Ready when you are.</h2>
              <p className="mt-4 text-lede text-ink-soft">
                Three questions to start. You can stop at any point and pick up where you left off.
              </p>
            </div>
            <Ctas />
          </FadeIn>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
