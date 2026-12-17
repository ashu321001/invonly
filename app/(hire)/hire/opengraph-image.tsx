import { OG_SIZE, ogCard } from "@/lib/og"

export const alt = "InvOnly for recruiters: verified talent who actually want your role."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  return ogCard({
    eyebrow: "InvOnly for recruiters",
    title: "Verified talent who actually want your role.",
    points: ["Every profile reviewed", "Work-email verified", "Search free, pay to unlock"],
  })
}
