import { sampleCv } from "@/data/sample-cv"
import type { Profile } from "@/types/profile"

/**
 * A complete, fictional member profile. The preview controls load it so a
 * reviewer can see verification, review and decisions without onboarding.
 */
export const sampleAccount = { name: "Ananya Rao", email: "ananya.rao@example.com", phone: "9876543210" }

export const sampleProfile: Profile = {
  cv: { name: "Ananya_Rao_CV.pdf", size: 182_000, uploadedAt: "2026-12-14T09:30:00+05:30" },
  employment: { ...sampleCv.employment },
  pay: { fixed: 42, variable: 6, hasEsops: "yes", esopValue: 8, esopVesting: "4 years, 1-year cliff", noticeDays: 60, servingNotice: false, buyout: "yes" },
  preferences: { status: "open", roles: ["Senior Software Engineer", "Staff Engineer", "Tech Lead"], cities: ["Bengaluru"], stages: ["growth", "late", "gcc"] },
  expectations: { expected: 55, minimum: 48, reasons: ["Bigger scope", "A stronger team"], note: "", offerInHand: "no" },
  education: {
    degree: sampleCv.education.degree,
    college: sampleCv.education.college ?? "",
    gradYear: sampleCv.education.gradYear,
    skills: [...(sampleCv.education.skills ?? [])],
    proof: [{ kind: "GitHub", url: "https://github.com/example" }],
  },
  privacy: { blocked: ["Razorpay"], showPayBand: true, consentReview: true, consentShare: true },
}
