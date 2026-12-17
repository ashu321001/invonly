import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

// Satoshi (ITF Free Font License, see app/fonts), static weights for images
async function fonts() {
  const dir = join(process.cwd(), "app/fonts")
  const [bold, medium] = await Promise.all([readFile(join(dir, "Satoshi-Bold.otf")), readFile(join(dir, "Satoshi-Medium.otf"))])
  return [
    { name: "Satoshi", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Satoshi", data: medium, weight: 500 as const, style: "normal" as const },
  ]
}

export const OG_SIZE = { width: 1200, height: 630 }

const BG = "#08090c"
const LIME = "#c8f25c"
const ON_LIME = "#0c1003"

/** The keyhole mark, drawn with plain shapes so it renders anywhere. */
export function OgMark({ size }: { size: number }) {
  const u = size / 32
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size, borderRadius: 9 * u, background: LIME }}>
      <div
        style={{
          position: "absolute",
          left: 11.4 * u,
          top: 8.6 * u,
          width: 9.2 * u,
          height: 9.2 * u,
          borderRadius: 9999,
          background: ON_LIME,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 13.6 * u,
          top: 15.5 * u,
          width: 4.8 * u,
          height: 8.3 * u,
          background: ON_LIME,
        }}
      />
    </div>
  )
}

/** A share card: mark, eyebrow, headline and a line of proof points. */
export async function ogCard({ eyebrow, title, points }: { eyebrow: string; title: string; points: string[] }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: `radial-gradient(ellipse 70% 60% at 50% -10%, rgba(200,242,92,0.16), ${BG} 70%)`,
          color: "#f3f4f6",
          fontFamily: "Satoshi",
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <OgMark size={56} />
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>InvOnly</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 26, color: LIME, fontWeight: 600 }}>{eyebrow}</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2.5, maxWidth: 980 }}>{title}</div>
        </div>
        <div style={{ display: "flex", gap: 34, fontSize: 24, color: "#aeb3bd" }}>
          {points.map((p) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: 9999, background: LIME }} />
              {p}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() }
  )
}
