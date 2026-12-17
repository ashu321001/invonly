import { OG_SIZE, ogCard } from "@/lib/og"

export const alt = "InvOnly: get found by verified recruiters. Free for candidates."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  return ogCard({
    eyebrow: "The premium candidate portal",
    title: "Get found by verified recruiters, without exposing your contact details.",
    points: ["Free for candidates", "Contact locked until unlocked", "invonly.in"],
  })
}
