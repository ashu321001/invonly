import { PlusIcon } from "lucide-react"

export const faqs = [
  {
    q: "Who gets accepted?",
    a: "People doing strong work in their field, judged on their role, experience, skills and proof of work. Not everyone is accepted. If it’s “not now”, we tell you why and when you can apply again.",
  },
  {
    q: "How do you stop spam calls?",
    a: "Only recruiters from verified companies can search, and your phone and email stay locked until one unlocks you. You see every company that does, and you can block or report anyone. A report gets that recruiter reviewed.",
  },
  {
    q: "Which companies hire here?",
    a: "We’re onboarding hiring teams from leading product companies, funded startups and global companies’ India centres. Every recruiter is verified before they can search.",
  },
  {
    q: "Is it really free?",
    a: "Yes. Members never pay, for anything. Recruiters pay a subscription to search the pool and use credits to unlock profiles, so the pool stays small and worth their time.",
  },
  {
    q: "What do recruiters see before they unlock me?",
    a: "Your profile card: name, role, current company, experience, skills, notice period, locations and verified badges, plus your expected pay band if you choose to show it. Your email and phone number stay locked until a verified recruiter unlocks you.",
  },
  {
    q: "What happens when a company unlocks me?",
    a: "A verified recruiter gets your email, phone number and CV, and will usually get in touch. The company and date appear in your account straight away, and you can block or report them.",
  },
  {
    q: "Can my current employer find me?",
    a: "No. Your current employer is blocked by default, and you can block any other company too. Blocked companies, and their group companies, never see you in search.",
  },
  {
    q: "Who can search the pool?",
    a: "Only recruiters whose company we’ve verified. You only appear in searches that match your roles, locations, pay and notice period, never in bulk lists.",
  },
  {
    q: "How do you keep the pool fresh?",
    a: "We check in every 30 days to confirm you’re still looking. If you’re not, one tap hides you from search until you’re ready again.",
  },
  {
    q: "What happens after I apply?",
    a: "Applying takes about 2 minutes. We verify your work or college email, and a person on our team reviews your application, usually within 72 hours. You’ll hear back either way, with a reason.",
  },
]

/** Native <details> accordion: accessible and dependency-free. */
export function Faq() {
  return (
    <div className="grid gap-2">
      {faqs.map((f) => (
        <details key={f.q} className="group rounded-2xl border border-hairline bg-surface/60 px-5 transition-colors open:bg-surface hover:border-hairline-strong">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/20 [&::-webkit-details-marker]:hidden">
            <span className="text-[1.0625rem] font-semibold tracking-[-0.01em]">{f.q}</span>
            <PlusIcon
              aria-hidden
              className="size-5 shrink-0 text-fg-muted transition-transform duration-300 ease-club group-open:rotate-45 group-open:text-lime"
            />
          </summary>
          <p className="max-w-prose pb-5 leading-relaxed text-fg-soft">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
