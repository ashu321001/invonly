import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { Eyebrow } from "@/components/brand/eyebrow"
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/fade-in"
import { DropPreview } from "@/components/marketing/drop-preview"
import { ExampleRoleCard } from "@/components/marketing/example-role-card"
import { Faq } from "@/components/marketing/faq"
import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"
import { Button } from "@/components/ui/button"
import { exampleRoles } from "@/data/roles"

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
    body: "Where our partner companies are hiring today. More cities will follow.",
  },
]

const steps = [
  {
    title: "Use an invite, or apply",
    body: "Three quick questions, then a short profile. About ten minutes, saved as you go.",
  },
  {
    title: "A person reviews you",
    body: "Usually within 72 hours. You’ll hear back either way, with a reason.",
  },
  {
    title: "Your weekly drop",
    body: "A few roles chosen for you each week, with the pay and why each one fits.",
  },
  {
    title: "Introductions on your terms",
    body: "Companies ask to meet you anonymously. Nothing is shared until you say yes.",
  },
]

const promises = [
  {
    title: "Your pay stays private",
    body: "A company sees it only after you accept their introduction.",
  },
  {
    title: "Block any company",
    body: "Your employer, its group companies, anyone. They’ll never see you, not even anonymously.",
  },
  {
    title: "No recruiter spam",
    body: "No cold calls and no mass messages. Only introductions you’ve agreed to.",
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
        <section className="mx-auto grid w-full max-w-page items-center gap-14 page-x pt-10 pb-20 md:pt-20 md:pb-32 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <FadeIn>
            <Eyebrow rule tone="accent">
              By invitation · Bengaluru &amp; Gurgaon
            </Eyebrow>
            <h1 className="mt-6 font-display text-display">
              The roles worth leaving for, <em className="italic">quietly</em>.
            </h1>
            <p className="mt-6 max-w-prose text-lede text-ink-soft">
              InvOnly is a private network for product and engineering people with 2 to 8 years’
              experience. Each week, a handful of roles chosen for you, with the pay shown up front.
              Companies see your name only when you say yes.
            </p>
            <div className="mt-10">
              <Ctas />
            </div>
            <p className="mt-5 text-sm text-ink-muted">
              Free for members. We never charge you for a job.
            </p>
          </FadeIn>
          <DropPreview roles={exampleRoles.slice(0, 3)} />
        </section>

        {/* Who it's for */}
        <section className="border-t border-line">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>Who it’s for</Eyebrow>
              <h2 className="mt-4 font-display text-h1">A small circle, on purpose.</h2>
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
                Every application is read by a person, usually within 72 hours.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* Example roles */}
        <section className="border-t border-line bg-bone/40">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>Recent roles</Eyebrow>
              <h2 className="mt-4 font-display text-h1">The kind of role you’ll see.</h2>
              <p className="mt-5 text-lede text-ink-soft">
                Examples from our partner companies, with names held back. The pay is always shown,
                and always in writing.
              </p>
            </FadeIn>
            <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exampleRoles.map((r) => (
                <StaggerItem key={r.id}>
                  <ExampleRoleCard role={r} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-line">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-32">
            <FadeIn className="max-w-prose">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="mt-4 font-display text-h1">Less searching. Better conversations.</h2>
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
              <Eyebrow tone="ivory">Our promise</Eyebrow>
              <h2 className="mt-5 font-display text-display">
                We never charge you <em className="italic">for a job.</em>
              </h2>
              <p className="mt-6 max-w-prose text-lede text-ivory/70">
                Not to apply, not for a premium tier, not when you’re hired. Companies pay us, so we
                only do well when you find a role you actually want.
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
