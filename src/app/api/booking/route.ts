/**
 * Booking proxy: browser → Next.js → Django. Keeps the Django URL and API key
 * server-side, so no CORS setup is needed and the key never reaches the client.
 */
export async function POST(request: Request) {
  const base = process.env.CMS_URL;
  const key = process.env.BOOKING_API_KEY;
  if (!base || !key) return Response.json({ error: "booking backend not configured" }, { status: 503 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }
  const text = JSON.stringify(body);
  if (text.length > 4000) return Response.json({ error: "too large" }, { status: 413 });

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/api/bookings/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": key },
      body: text,
      signal: AbortSignal.timeout(6000),
    });
    return Response.json(await res.json(), { status: res.status });
  } catch {
    return Response.json({ error: "booking backend unreachable" }, { status: 502 });
  }
}
