import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BanIcon,
  BellRingIcon,
  BuildingIcon,
  CheckIcon,
  LockIcon,
  PhoneOffIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react"
import { ProfileCard } from "@/components/brand/profile-card"
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/fade-in"
import { Faq, faqs } from "@/components/marketing/faq"
import { JsonLd } from "@/components/seo/json-ld"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"
import { LiveActivity } from "@/components/marketing/live-activity"
import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"
import { Button } from "@/components/ui/button"
import { sampleCards } from "@/data/sample-candidates"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: SITE_DESCRIPTION,
    email: "hello@invonly.in",
    areaServed: "IN",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "en-IN",
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
]

const steps = [
  { title: "Apply in 2 minutes", body: "Your work and what you want. Add your CV if you like. An invite code is optional." },
  { title: "A person reviews you", body: "Confirm your work email, and we review your application within 72 hours. Top performers are in." },
  { title: "Verified recruiters find you", body: "You only appear in searches that fit your roles, locations, pay and notice, at companies you’d consider." },
  { title: "See every company", body: "When a verified recruiter unlocks your contact details, you see who, from where, and when." },
]

const pillars = [
  {
    icon: BadgeCheckIcon,
    title: "Only top performers",
    body: "A person reviews every application. Not everyone gets in, which is why recruiters take InvOnly profiles seriously.",
  },
  {
    icon: RefreshCwIcon,
    title: "Always fresh",
    body: "We check in with members every 30 days. Anyone not looking is hidden from search, so recruiters never chase stale profiles.",
  },
  {
    icon: PhoneOffIcon,
    title: "No spam calls",
    body: "Only verified recruiters can search. Your phone and email stay locked until one unlocks you, and one report gets them reviewed.",
  },
  {
    icon: BuildingIcon,
    title: "Real jobs, real companies",
    body: "We’re onboarding hiring teams from top companies, and every one is verified before they can search.",
  },
]

function Ctas({ center = false }: { center?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${center ? "sm:justify-center" : ""}`}>
      <Button asChild size="lg">
        <Link href="/join">
          Apply in 2 minutes <ArrowRightIcon />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/join#invite">I have an invite code</Link>
      </Button>
    </div>
  )
}

export default function LandingPage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main className="flex-1 overflow-x-clip">
        {/* Hero */}
        <section className="relative">
          <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
          <div
            aria-hidden
            className="absolute -top-40 left-1/2 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-lime/[0.07] blur-[120px]"
          />
          <div className="relative mx-auto grid w-full max-w-page items-center gap-14 page-x pt-14 pb-20 md:pt-24 md:pb-28 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <FadeIn>
              <p className="inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-white/[0.03] py-1 pr-3 pl-1 text-sm text-fg-soft">
                <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-semibold text-on-lime">Premium</span>
                Job portal · membership by application
              </p>
              <h1 className="mt-6 font-display text-display">
                Premium jobs, for <span className="text-lime">top performers</span> only.
              </h1>
              <p className="mt-6 max-w-[34rem] text-lede text-fg-soft">
                Apply in 2 minutes. If you’re among the best at what you do, you’re in, and verified recruiters from top
                companies come to you. No spam calls. No fake recruiters. No stale profiles.
              </p>
              <div className="mt-9">
                <Ctas />
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-fg-muted">
                {["Free for candidates, always", "Every recruiter verified", "No spam calls"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <CheckIcon aria-hidden className="size-4 text-lime" /> {t}
                  </li>
                ))}
              </ul>
            </FadeIn>

            <FadeIn delay={0.15} className="relative mx-auto w-full max-w-[26rem]">
              <ProfileCard card={sampleCards[0]} />
              <LiveActivity className="relative z-10 mt-4 lg:-ml-20 lg:w-[20rem]" />
              <p className="mt-3 text-center text-xs text-fg-muted lg:hidden">Example profile and activity</p>
            </FadeIn>
          </div>
        </section>

        {/* Why it's different */}
        <section id="why" className="scroll-mt-20 border-t border-hairline">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-28">
            <FadeIn className="max-w-2xl">
              <p className="text-sm font-semibold text-lime">Why InvOnly is different</p>
              <h2 className="mt-3 font-display text-h1">A high-end job portal, kept that way on purpose.</h2>
            </FadeIn>
            <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((p) => (
                <StaggerItem key={p.title} className="panel p-6">
                  <p.icon aria-hidden className="size-5 text-lime" />
                  <h3 className="mt-4 font-display text-h3">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-fg-soft">{p.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* Privacy bento */}
        <section id="privacy" className="scroll-mt-20 border-t border-hairline">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-28">
            <FadeIn className="max-w-2xl">
              <p className="text-sm font-semibold text-lime">Built for people who already have a good job</p>
              <h2 className="mt-3 font-display text-h1">Visible to the right recruiters. Private from everyone else.</h2>
            </FadeIn>

            <Stagger className="mt-12 grid gap-4 md:grid-cols-6">
              <StaggerItem className="panel relative overflow-hidden p-6 md:col-span-4">
                <LockIcon aria-hidden className="size-5 text-lime" />
                <h3 className="mt-4 font-display text-h3">Your contact stays locked</h3>
                <p className="mt-2 max-w-md text-fg-soft">
                  Recruiters see your work: role, company, skills, notice. Email, phone and CV open only when a verified
                  recruiter spends a credit to unlock you.
                </p>
                <div className="mt-6 grid max-w-sm gap-2 rounded-xl border border-dashed border-lime/30 bg-lime/[0.04] p-4 text-sm">
                  <p className="flex justify-between gap-4"><span className="text-fg-muted">Email</span><span className="blur-[5px] select-none" aria-hidden>ishita@mailbox.in</span></p>
                  <p className="flex justify-between gap-4"><span className="text-fg-muted">Phone</span><span className="blur-[5px] select-none" aria-hidden>+91 98•• ••• 210</span></p>
                </div>
              </StaggerItem>

              <StaggerItem className="panel p-6 md:col-span-2">
                <p className="font-display text-[3.5rem] leading-none tracking-[-0.05em] text-lime">₹0</p>
                <h3 className="mt-4 font-display text-h3">Never pay for a job</h3>
                <p className="mt-2 text-fg-soft">Not to join, not for a premium tier, not when you’re hired. Recruiters pay to search.</p>
              </StaggerItem>

              <StaggerItem className="panel p-6 md:col-span-2">
                <BellRingIcon aria-hidden className="size-5 text-lime" />
                <h3 className="mt-4 font-display text-h3">See every unlock</h3>
                <ul className="mt-4 grid gap-2 text-sm">
                  {[["Ledgerline", "2d"], ["Northstar Cloud", "1w"], ["Kestrel Commerce", "2w"]].map(([c, t]) => (
                    <li key={c} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2">
                      <span className="text-fg-soft">{c}</span>
                      <span className="text-xs text-fg-muted">{t}</span>
                    </li>
                  ))}
                </ul>
              </StaggerItem>

              <StaggerItem className="panel p-6 md:col-span-2">
                <ShieldCheckIcon aria-hidden className="size-5 text-lime" />
                <h3 className="mt-4 font-display text-h3">Verified recruiters only</h3>
                <p className="mt-2 text-fg-soft">Every recruiter confirms their company before they can search. Misuse means losing access.</p>
              </StaggerItem>

              <StaggerItem className="panel p-6 md:col-span-2">
                <BanIcon aria-hidden className="size-5 text-lime" />
                <h3 className="mt-4 font-display text-h3">Block anyone</h3>
                <p className="mt-2 text-fg-soft">Your current employer is blocked by default. Add any company or group, any time.</p>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 border-t border-hairline">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-28">
            <FadeIn className="max-w-2xl">
              <p className="text-sm font-semibold text-lime">How it works</p>
              <h2 className="mt-3 font-display text-h1">From application to your next role.</h2>
            </FadeIn>
            <Stagger className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <StaggerItem key={s.title} className="panel p-6">
                  <span className="flex size-9 items-center justify-center rounded-full bg-lime font-display text-sm text-on-lime tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-h3">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-fg-soft">{s.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* Example profiles */}
        <section className="border-t border-hairline">
          <div className="mx-auto w-full max-w-page page-x py-20 md:py-28">
            <FadeIn className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-lime">In the pool</p>
                <h2 className="mt-3 font-display text-h1">Profiles recruiters actually want to open.</h2>
              </div>
              <p className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
                <SparklesIcon aria-hidden className="size-4" /> Example members
              </p>
            </FadeIn>
            <Stagger className="mt-12 grid gap-5 lg:grid-cols-3">
              {sampleCards.slice(0, 3).map((c) => (
                <StaggerItem key={c.candidateId}>
                  <ProfileCard card={c} className="h-full [&>article]:h-full" />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-hairline">
          <div className="mx-auto grid w-full max-w-page gap-10 page-x py-20 md:grid-cols-[1fr_1.5fr] md:gap-16 md:py-28">
            <FadeIn>
              <p className="text-sm font-semibold text-lime">Questions</p>
              <h2 className="mt-3 font-display text-h1">Asked, and answered.</h2>
            </FadeIn>
            <FadeIn delay={0.1}>
              <Faq />
            </FadeIn>
          </div>
        </section>

        {/* Final CTA */}
        <section className="page-x pb-20 md:pb-28">
          <FadeIn className="relative mx-auto max-w-page overflow-hidden rounded-[28px] border border-hairline-strong bg-surface px-6 py-16 text-center md:py-20">
            <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-lime/[0.12] blur-[100px]" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-h1">Your next role should find you.</h2>
              <p className="mx-auto mt-4 max-w-md text-lede text-fg-soft">Two minutes to apply. Free, always. Your contact details stay locked until you’re unlocked.</p>
              <div className="mt-9">
                <Ctas center />
              </div>
            </div>
          </FadeIn>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
