import { unsubscribe } from "@/app/_actions/updates"

/** One-click unsubscribe from mail apps (RFC 8058): they POST to the List-Unsubscribe link */
export async function POST(request: Request) {
  const url = new URL(request.url)
  const res = await unsubscribe(url.searchParams.get("id") ?? "", url.searchParams.get("t") ?? "")
  return new Response(res.ok ? "Unsubscribed" : "Invalid link", { status: res.ok ? 200 : 400 })
}
