import { OG_SIZE, ogCard } from "@/lib/og"

export const alt = "InvOnly: premium jobs, for top performers only. Free for candidates, no spam calls."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  return ogCard({
    eyebrow: "The premium job portal",
    title: "Premium jobs, for top performers only.",
    points: ["Apply in 2 minutes", "Verified recruiters", "No spam calls"],
  })
}
