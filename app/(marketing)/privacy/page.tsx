import type { Metadata } from "next"
import { Clause, CONTACT_EMAIL, LegalPage } from "@/components/legal/legal-page"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What InvOnly collects, who sees it, and how to delete it.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="InvOnly holds sensitive things about you: your CV, your pay and the fact that you might move. This page says, in plain words, what we keep, who can see it and how to delete it."
    >
      <Clause title="1. Who we are">
        <p>
          InvOnly (“we”) runs invonly.in, a portal where professionals keep a verified profile
          that verified recruiters can search. For anything about your data, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-lime underline underline-offset-4">{CONTACT_EMAIL}</a>. This
          address is also our grievance contact.
        </p>
      </Clause>

      <Clause title="2. What we collect">
        <ul>
          <li><strong>Account:</strong> your name, email address and phone number.</li>
          <li><strong>Profile:</strong> your CV, current job, experience, education, skills, links to your work, current pay (fixed, variable and ESOPs), notice period, and what you’re looking for: roles, locations, expected and minimum pay, and companies to block.</li>
          <li><strong>Verification:</strong> the work or college email you confirm. We use it to check your employer or college.</li>
          <li><strong>Usage:</strong> which steps you’ve completed, when you signed in, and the link or campaign that brought you here.</li>
          <li><strong>Recruiters:</strong> name, work email, title and company details.</li>
        </ul>
        <p>We don’t use advertising trackers, and we don’t sell data to anyone.</p>
      </Clause>

      <Clause title="3. Why we use it">
        <ul>
          <li>To review your application and decide whether to accept it.</li>
          <li>To show your profile to verified recruiters whose searches, and companies, fit what you asked for.</li>
          <li>To send you sign-in codes, your decision, and updates about your account. You can turn off updates at any time; codes and decisions are always sent.</li>
          <li>To keep the service safe: stopping spam, fake accounts and misuse.</li>
        </ul>
        <p>We process your data because you asked us to, by applying and agreeing to these terms. You can withdraw that consent by deleting your account.</p>
      </Clause>

      <Clause title="4. Who sees what">
        <ul>
          <li><strong>Before unlock:</strong> verified recruiters can see your profile card: name, title, experience, skills, locations, notice period and, only if you switch it on, your expected pay band.</li>
          <li><strong>After unlock:</strong> a recruiter who unlocks you also sees your email, phone and CV. You see every company that unlocks you, and when.</li>
          <li><strong>Never shown:</strong> your exact current pay. Companies you block never see you at all, including your current employer, which is blocked for you automatically.</li>
          <li><strong>Our team:</strong> a small number of people review applications and handle support.</li>
        </ul>
      </Clause>

      <Clause title="5. Services we use">
        <p>We use a few trusted providers to run InvOnly. They process data only on our instructions:</p>
        <ul>
          <li>Vercel (website hosting, servers in Mumbai)</li>
          <li>Supabase (database and CV storage, in Mumbai)</li>
          <li>Resend (sending emails)</li>
          <li>Anthropic (when switched on, AI that reads your CV to fill in your profile and suggest improvements; it isn’t used to train AI models)</li>
        </ul>
      </Clause>

      <Clause title="6. How long we keep it">
        <p>
          We keep your profile while your account is open. If you delete your account, we delete your profile, CV and
          history straight away. Recruiters who unlocked you keep only what they saw at the time. If you apply and we
          don’t accept you, we keep your application so you can reapply, unless you ask us to delete it.
        </p>
      </Clause>

      <Clause title="7. Your rights">
        <p>Under India’s Digital Personal Data Protection Act, 2023, you can:</p>
        <ul>
          <li>see and correct your data (most of it is editable in your profile);</li>
          <li>delete your account and data (Settings → Delete my account), or ask us to;</li>
          <li>withdraw consent, pause your visibility, or block companies at any time;</li>
          <li>raise a complaint with us, and if you’re not satisfied, with the Data Protection Board of India;</li>
          <li>nominate someone to act for you if you can’t.</li>
        </ul>
        <p>Write to {CONTACT_EMAIL} and we’ll reply within 7 days.</p>
      </Clause>

      <Clause title="8. Security">
        <p>
          Data is encrypted in transit and stored in access-controlled systems. Sign-in uses one-time codes, not
          passwords. If we ever learn of a breach that affects you, we’ll tell you and the authorities as the law
          requires.
        </p>
      </Clause>

      <Clause title="9. Changes">
        <p>If we change this policy in a way that matters, we’ll email you before it takes effect.</p>
      </Clause>
    </LegalPage>
  )
}
