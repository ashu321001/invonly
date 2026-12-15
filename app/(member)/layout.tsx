import { MemberFrame } from "@/components/member/member-frame"

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return <MemberFrame>{children}</MemberFrame>
}
