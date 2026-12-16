import { Wordmark } from "@/components/brand/wordmark"

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto grid w-full max-w-page gap-8 page-x py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark size="sm" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
            The premium candidate portal for product and engineering talent in India.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-fg">For candidates</p>
          <ul className="mt-3 grid gap-2 text-fg-muted">
            <li>Free, always</li>
            <li>Contact locked until unlock</li>
            <li>Block any company</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-fg">For recruiters</p>
          <ul className="mt-3 grid gap-2 text-fg-muted">
            <li>Verified access only</li>
            <li>Opening soon</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-hairline">
        <p className="mx-auto w-full max-w-page page-x py-5 text-xs text-fg-muted">© 2026 InvOnly · Bengaluru · Gurgaon</p>
      </div>
    </footer>
  )
}
