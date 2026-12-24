import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

/** Called by Django (post_save/post_delete) so admin edits show up immediately. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = request.headers.get("x-revalidate-secret") ?? "";
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ error: "forbidden" }, { status: 403 });
  revalidateTag("cms", { expire: 0 });
  return Response.json({ revalidated: true, at: Date.now() });
}
