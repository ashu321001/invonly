import { Wordmark } from "@/components/brand/wordmark"

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-page flex-col gap-6 page-x py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Wordmark size="sm" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
            A private, verified pool of product and engineering people in India.
          </p>
        </div>
        <p className="text-sm text-ink-muted">Bengaluru · Gurgaon · © 2026 InvOnly</p>
      </div>
    </footer>
  )
}
