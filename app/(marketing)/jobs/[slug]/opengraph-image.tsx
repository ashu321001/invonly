import { OG_SIZE, ogCard } from "@/lib/og"
import { jobPay, jobPlace } from "@/lib/jobs"
import { jobBySlug } from "@/lib/server/jobs"

export const alt = "A job on InvOnly, with the pay range"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const job = await jobBySlug(slug)
  if (!job) return ogCard({ eyebrow: "InvOnly jobs", title: "Premium jobs, for top performers only.", points: ["Pay on every job", "Verified recruiters", "No spam calls"] })
  return ogCard({
    eyebrow: `${job.companyName} is hiring`,
    title: job.title.length > 60 ? `${job.title.slice(0, 57)}…` : job.title,
    points: [`${jobPay(job).replace(/₹/g, "INR ")} a year`, jobPlace(job).slice(0, 34), "Apply on InvOnly"],
  })
}
