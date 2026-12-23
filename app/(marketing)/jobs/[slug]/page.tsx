import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, BriefcaseBusinessIcon, ClockIcon, MapPinIcon, ShieldCheckIcon, WalletIcon } from "lucide-react"
import { SiteFooter } from "@/components/marketing/site-footer"
import { SiteHeader } from "@/components/marketing/site-header"
import { ApplyBox } from "@/components/jobs/apply-box"
import { JsonLd } from "@/components/seo/json-ld"
import { Skeleton } from "@/components/ui/skeleton"
import { functionLabels } from "@/lib/format-labels"
import { jobExperience, jobPay, jobPlace, jobPostingJsonLd, jobTypeLabels } from "@/lib/jobs"
import { jobBySlug } from "@/lib/server/jobs"
import { SITE_NAME, SITE_URL } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const job = await jobBySlug(slug)
  if (!job) return { title: "Job not found", robots: { index: false, follow: true } }
  const open = job.status === "live"
  const title = `${job.title} at ${job.companyName}`
  const description = `${jobPay(job)} a year · ${jobPlace(job)} · ${jobExperience(job)}. ${job.description.replace(/\s+/g, " ").slice(0, 140)}…`
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${job.slug}` },
    robots: open ? undefined : { index: false, follow: true },
    openGraph: { title: `${title} · ${jobPay(job)}`, description, url: `/jobs/${job.slug}`, type: "website" },
    twitter: { card: "summary_large_image", title: `${title} · ${jobPay(job)}`, description },
  }
}

export default function JobPage({ params }: Props) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-page flex-1 page-x pt-10 pb-24 md:pt-14">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 rounded-md text-sm text-fg-muted outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/30">
          <ArrowLeftIcon aria-hidden className="size-4" /> All jobs
        </Link>
        <Suspense fallback={<JobSkeleton />}>
          <JobBody params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  )
}

function JobSkeleton() {
  return (
    <div className="mt-8 grid gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="mt-6 h-64 rounded-2xl" />
    </div>
  )
}

async function JobBody({ params }: Props) {
  const { slug } = await params
  const job = await jobBySlug(slug)
  if (!job) notFound()
  const url = `${SITE_URL}/jobs/${job.slug}`
  const open = job.status === "live"
  const facts = [
    { icon: WalletIcon, label: "Fixed pay", value: `${jobPay(job)} a year` },
    { icon: MapPinIcon, label: "Where", value: jobPlace(job) },
    { icon: ClockIcon, label: "Experience", value: jobExperience(job) },
    { icon: BriefcaseBusinessIcon, label: "Type", value: `${jobTypeLabels[job.jobType]} · ${functionLabels[job.function]}` },
  ]
  return (
    <>
      {open && <JsonLd data={jobPostingJsonLd(job, url, SITE_NAME)} />}
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
        <article className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-sm text-fg-soft">
            <ShieldCheckIcon aria-hidden className="size-4 text-positive" /> {job.companyName}
            {job.company.stageLabel && !job.confidential && <span className="text-fg-muted">· {job.company.stageLabel}</span>}
          </p>
          <h1 className="mt-3 font-display text-h1">{job.title}</h1>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="panel flex items-start gap-3 rounded-2xl p-4">
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-lime" />
                <div>
                  <dt className="text-xs text-fg-muted">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <section className="mt-8" aria-labelledby="about-h">
            <h2 id="about-h" className="font-display text-h3">
              About the role
            </h2>
            <div className="mt-3 grid gap-4 text-[0.9375rem] leading-relaxed text-fg-soft">
              {job.description.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </section>
          {job.skills.length > 0 && (
            <section className="mt-8" aria-labelledby="skills-h">
              <h2 id="skills-h" className="font-semibold">
                Skills
              </h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {job.skills.map((s) => (
                  <li key={s} className="rounded-full border border-hairline-strong px-2.5 py-1 text-sm text-fg-soft">
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
        <aside className="lg:sticky lg:top-24">
          <ApplyBox job={{ id: job.id, slug: job.slug, title: job.title, companyName: job.companyName, open, expiresAt: job.expiresAt }} />
        </aside>
      </div>
    </>
  )
}
