import type { Metadata } from "next"
import { Wordmark } from "@/components/brand/wordmark"
import { Eyebrow } from "@/components/brand/eyebrow"
import { PayRange } from "@/components/brand/pay-range"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowRightIcon, BanIcon, FlagIcon } from "lucide-react"
import { AnonymousCard } from "@/components/brand/anonymous-card"
import { sampleCards } from "@/data/sample-candidates"
import { ChoiceDemo, FormDemo, MembershipCardDemo, MotionDemo, OverlayDemo } from "./_components/demos"

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
}

const palette = [
  { name: "ivory", hex: "#F7F3EC", role: "Page background", className: "bg-ivory" },
  { name: "paper", hex: "#FBF9F5", role: "Cards and inputs", className: "bg-paper" },
  { name: "bone", hex: "#EDE6DA", role: "Subtle fills, selected", className: "bg-bone" },
  { name: "line", hex: "#E0D8CB", role: "Hairline borders", className: "bg-line" },
  { name: "ink", hex: "#15171C", role: "Text, primary buttons", className: "bg-ink", dark: true },
  { name: "ink-soft", hex: "#3B3E45", role: "Secondary text", className: "bg-ink-soft", dark: true },
  { name: "ink-muted", hex: "#6E6B66", role: "Labels and hints", className: "bg-ink-muted", dark: true },
  { name: "oxblood", hex: "#7A2E26", role: "The one accent", className: "bg-oxblood", dark: true },
  { name: "sage", hex: "#4F6B55", role: "Positive status", className: "bg-sage", dark: true },
  { name: "ochre", hex: "#8A6118", role: "Caution status", className: "bg-ochre", dark: true },
]

function Section({
  id,
  eyebrow,
  title,
  note,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="grid gap-10 py-16 md:grid-cols-[14rem_1fr] md:gap-16 md:py-24">
      <header className="md:sticky md:top-10 md:self-start">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 font-display text-h2">{title}</h2>
        {note && <p className="mt-3 text-sm leading-relaxed text-ink-muted">{note}</p>}
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default function DesignPage() {
  return (
    <main className="mx-auto w-full max-w-page page-x pb-24">
      <div className="flex items-center justify-between py-6">
        <Wordmark />
        <Badge variant="secondary">Internal · v0.1</Badge>
      </div>

      <header className="max-w-prose pt-12 pb-8 md:pt-20">
        <Eyebrow rule tone="accent">
          Design system
        </Eyebrow>
        <h1 className="mt-5 font-display text-display">The house style.</h1>
        <p className="mt-6 text-lede text-ink-soft">
          Quiet, unhurried, private. Every screen in InvOnly is built from the tokens and pieces on
          this page. If something isn’t here, it probably shouldn’t be in the product.
        </p>
      </header>

      <Separator />

      <Section id="card" eyebrow="01 · The moment" title="Membership card" note="Shown once on acceptance, then kept on the member’s profile. Tilts toward the cursor on desktop.">
        <div className="rounded-member border border-line bg-bone/50 px-6 py-14 md:py-20">
          <MembershipCardDemo />
        </div>
      </Section>

      <Separator />

      <Section id="colour" eyebrow="02 · Colour" title="Ivory, ink and oxblood" note="One accent, used for the decisive action on a screen and almost nowhere else.">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {palette.map((c) => (
            <li key={c.name} className="overflow-hidden rounded-card border border-line bg-paper">
              <div className={`h-20 ${c.className} ${c.dark ? "" : "border-b border-line"}`} />
              <div className="p-3">
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-ink-muted tabular-nums">{c.hex}</p>
                <p className="mt-1 text-xs leading-snug text-ink-muted">{c.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Separator />

      <Section id="type" eyebrow="03 · Type" title="Newsreader and Inter" note="Serif for headlines, names and numbers that matter. Sans for everything you read or fill in.">
        <div className="grid gap-8">
          <div>
            <p className="mb-2 text-xs text-ink-muted">Display · 40–60px</p>
            <p className="font-display text-display">Not a job board.</p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">H1 · 32–44px</p>
            <p className="font-display text-h1">Found by the right recruiters.</p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">H2 · 24–30px</p>
            <p className="font-display text-h2">Who unlocked you this month</p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">H3 · 20px</p>
            <p className="font-display text-h3">Senior Product Manager · 6 years</p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">Lede · 17–20px</p>
            <p className="max-w-prose text-lede text-ink-soft">
              A private, verified pool of India’s best product and engineering people. You never pay
              for a job.
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">Body · 16px</p>
            <p className="max-w-prose leading-relaxed text-ink-soft">
              Recruiters see an anonymous card first: your title, skills, notice and cities. Your
              name and employer are shared only when a verified recruiter unlocks you, and you see
              every one who does.
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">Eyebrow · 12px, tracked</p>
            <Eyebrow>Members only</Eyebrow>
          </div>
          <div>
            <p className="mb-2 text-xs text-ink-muted">Italic, for emphasis in display</p>
            <p className="font-display text-h1">
              By <em className="italic">invitation</em>.
            </p>
          </div>
        </div>
      </Section>

      <Separator />

      <Section id="pay" eyebrow="04 · Money" title="Pay, the Indian way" note="Lakhs and crores, tabular figures, always labelled fixed or total.">
        <div className="grid gap-6">
          <PayRange min={48} max={62} extras={["ESOPs"]} size="lg" />
          <PayRange min={85} max={110} basis="total" />
          <PayRange min={120} max={150} extras={["ESOPs", "Joining bonus"]} />
          <PayRange min={0} max={0} hidden />
        </div>
      </Section>

      <Separator />

      <Section id="buttons" eyebrow="05 · Actions" title="Buttons" note="44px tall by default. Ink for everyday actions, oxblood only for the one that counts.">
        <div className="grid gap-8">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Continue</Button>
            <Button variant="accent">Submit for review</Button>
            <Button variant="outline">Update preferences</Button>
            <Button variant="secondary">Skip for now</Button>
            <Button variant="ghost">Block company</Button>
            <Button variant="link">Read how privacy works</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg">
              Request an invite <ArrowRightIcon />
            </Button>
            <Button size="sm" variant="outline">
              <FlagIcon /> Report
            </Button>
            <Button size="icon" variant="outline" aria-label="Block company">
              <BanIcon />
            </Button>
            <Button disabled>Disabled</Button>
          </div>
        </div>
      </Section>

      <Separator />

      <Section id="forms" eyebrow="06 · Inputs" title="Forms" note="48px fields with 16px text so phones never zoom. Help text says why we ask.">
        <div className="max-w-md">
          <FormDemo />
        </div>
      </Section>

      <Separator />

      <Section id="choices" eyebrow="07 · Choices" title="Choice cards" note="One question per onboarding screen, answered with a tap. Arrow keys move between options.">
        <div className="max-w-lg">
          <ChoiceDemo />
        </div>
      </Section>

      <Separator />

      <Section id="status" eyebrow="08 · Status" title="Badges" note="Status always carries a word. Colour is a hint, never the message.">
        <div className="flex flex-wrap gap-2">
          <Badge>Member</Badge>
          <Badge variant="outline">Fintech · Late stage</Badge>
          <Badge variant="secondary">Verified recruiter</Badge>
          <Badge variant="accent">Unlocked you</Badge>
          <Badge variant="positive">Preferences fresh</Badge>
          <Badge variant="caution">In review · 48h left</Badge>
          <Badge variant="destructive">Blocked</Badge>
        </div>
      </Section>

      <Separator />

      <Section id="surfaces" eyebrow="09 · Surfaces" title="Cards and tabs" note="Hairlines instead of shadows. Shadows are only for things that float.">
        <div className="grid gap-8">
          <AnonymousCard card={sampleCards[0]} />

          <Tabs defaultValue="active">
            <TabsList>
              <TabsTrigger value="active">Unlocks</TabsTrigger>
              <TabsTrigger value="saved">Views</TabsTrigger>
              <TabsTrigger value="closed">Blocked</TabsTrigger>
            </TabsList>
            <TabsContent value="active" className="pt-4 text-ink-soft">4 companies unlocked you this month.</TabsContent>
            <TabsContent value="saved" className="pt-4 text-ink-soft">16 profile views this month.</TabsContent>
            <TabsContent value="closed" className="pt-4 text-ink-soft">No companies blocked yet.</TabsContent>
          </Tabs>

          <div className="grid gap-3 rounded-card border border-line bg-paper p-6" aria-label="Loading example">
            <Skeleton className="h-3 w-24 bg-bone" />
            <Skeleton className="h-6 w-3/4 bg-bone" />
            <Skeleton className="h-4 w-1/2 bg-bone" />
          </div>
        </div>
      </Section>

      <Separator />

      <Section id="overlays" eyebrow="10 · Feedback" title="Overlays and progress" note="Dialogs for decisions, bottom sheets on mobile for quick input, toasts that never shout.">
        <OverlayDemo />
      </Section>

      <Separator />

      <Section id="motion" eyebrow="11 · Motion" title="Calm by default" note="Fade and an 8px rise, 60ms stagger, ease-out. No bounce. Reduced-motion settings turn it all off.">
        <MotionDemo />
      </Section>
    </main>
  )
}
