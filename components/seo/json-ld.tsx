/**
 * Structured data for search engines (schema.org JSON-LD). Content is our own
 * constant text, serialised with "<" escaped so it can never close the tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
