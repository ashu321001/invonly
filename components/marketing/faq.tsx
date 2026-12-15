import { PlusIcon } from "lucide-react"

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. Members never pay anything, for anything. Companies pay us when they hire, so we only succeed when you find a role you actually want.",
  },
  {
    q: "Who can see my profile?",
    a: "Our team, and partner companies, who see an anonymous summary: your level, skills and what you’re looking for. Your name, current employer and pay stay hidden until you accept an introduction.",
  },
  {
    q: "Can my current employer find out?",
    a: "You can block any company, including your own and its group companies. Blocked companies never see you, not even anonymously.",
  },
  {
    q: "Why do you need my pay details?",
    a: "So we only show you roles that are a real step up. Your pay is never shown to a company until you say yes to an intro, and you can choose to share only your expected range.",
  },
  {
    q: "What happens after I apply?",
    a: "A person on our team reviews every application, usually within 72 hours. You’ll hear back either way, with a reason.",
  },
]

/** Native <details> accordion: accessible and dependency-free. */
export function Faq() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/20 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-h3">{f.q}</span>
            <PlusIcon
              aria-hidden
              className="size-5 shrink-0 text-ink-muted transition-transform duration-300 ease-club group-open:rotate-45"
            />
          </summary>
          <p className="max-w-prose pb-6 leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
