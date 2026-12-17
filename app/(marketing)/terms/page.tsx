import type { Metadata } from "next"
import { Clause, CONTACT_EMAIL, LegalPage } from "@/components/legal/legal-page"

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for candidates and recruiters on InvOnly.",
  alternates: { canonical: "/terms" },
}

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="The short version: be honest about yourself, respect other people’s privacy, and never ask a candidate for money. The details are below."
    >
      <Clause title="1. The service">
        <p>
          InvOnly is a portal where reviewed professionals keep a profile, and verified
          recruiters search it. We don’t post jobs, and we don’t guarantee interviews, offers or hires. By using
          invonly.in you agree to these terms and to our{" "}
          <a href="/privacy" className="text-lime underline underline-offset-4">Privacy Policy</a>.
        </p>
      </Clause>

      <Clause title="2. Candidates">
        <ul>
          <li>InvOnly is free for candidates. We will never charge you for a job, and no one on InvOnly may ask you for money.</li>
          <li>Tell the truth about your work, pay and education. We may remove profiles that are false or misleading.</li>
          <li>Membership is decided by a person, and we always give you a reason. We can decline, waitlist or remove a profile at our discretion.</li>
          <li>You must be at least 18 and legally able to work in the roles you’re looking for.</li>
          <li>You can pause your visibility or delete your account at any time.</li>
        </ul>
      </Clause>

      <Clause title="3. Recruiters">
        <ul>
          <li>You must work for the company you sign up with, and use your company email. We verify every company.</li>
          <li>Unlock someone only when you have a real, open role for them. No mass, copy-paste or automated messages.</li>
          <li>Never ask a candidate for money, for anything.</li>
          <li>Use candidate data only to hire for your company. Don’t sell, share or export it, or add it to other databases.</li>
          <li>Respect a no, and don’t contact someone again about the same role.</li>
          <li>Candidates see every unlock and can report misuse. We may suspend or close accounts that break these rules, without refund.</li>
        </ul>
      </Clause>

      <Clause title="4. Everyone">
        <ul>
          <li>Keep your sign-in email secure. You’re responsible for what happens under your account.</li>
          <li>Don’t scrape, copy or resell InvOnly content, try to get around our security, or use the service for anything unlawful.</li>
          <li>You keep ownership of what you upload. You let us store it and show it as these terms and the Privacy Policy describe.</li>
        </ul>
      </Clause>

      <Clause title="5. Early access">
        <p>
          InvOnly is new, and some features (such as recruiter plans and credits) are still being built. We provide the
          service as it is, and to the extent the law allows, we aren’t liable for indirect losses, or for decisions
          that candidates and recruiters make about each other.
        </p>
      </Clause>

      <Clause title="6. Changes and contact">
        <p>
          We may update these terms; if a change matters, we’ll email you first. These terms are governed by the laws of
          India. Questions or complaints: <a href={`mailto:${CONTACT_EMAIL}`} className="text-lime underline underline-offset-4">{CONTACT_EMAIL}</a>.
        </p>
      </Clause>
    </LegalPage>
  )
}
