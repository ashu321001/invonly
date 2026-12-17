import { ImageResponse } from "next/og"
import { OgMark } from "@/lib/og"

// A plain PNG logo at /logo.png, for search engines' organisation details
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#08090c" }}>
        <OgMark size={400} />
      </div>
    ),
    { width: 512, height: 512 }
  )
}
