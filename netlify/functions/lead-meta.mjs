// POST /api/lead-meta — Dec 3: the regular site form (SiteScript.astro) sends its lead to Make → monday as before.
// This function only adds what Make can't carry:
//   1. the browser identifiers (Meta cookies, IP, user agent) → Zebra's worker, kept by lead id, so the worker's
//      lead-quality report to Meta (green/orange → Qualified, red → Disqualified) is matched to this visitor
//   2. a server-side Meta "Lead" with the same event id as the browser Pixel (Meta de-duplicates)
// No form answers and no financial data. Failures are logged only – the lead itself already went to Make.
//
// Env (Netlify): LEAD_WEBHOOK_URL (the worker's /hooks/zebra-check-lead – this function uses the worker's
// /hooks/zebra-site-meta next to it, or LEAD_META_URL if set), WEBHOOK_SECRET (signs the call),
// META_PIXEL_ID / META_CAPI_TOKEN (optional).
import { env, json, checkOrigin, hmac, sendCapi, clientIp } from "../lib/shared.mjs";

const str = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export default async (req) => {
  const { ok: originOk, origin } = checkOrigin(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" } });
  if (req.method !== "POST") return json(405, { ok: false }, origin);
  if (!originOk) return json(403, { ok: false });
  const raw = await req.text();
  if (raw.length > 4000) return json(413, { ok: false }, origin);
  let b; try { b = JSON.parse(raw); } catch { return json(400, { ok: false }, origin); }

  const leadId = str(b.lead_id, 64);
  if (!/^[\w-]{8,64}$/.test(leadId)) return json(400, { ok: false }, origin);
  const eventId = str(b.event_id, 100) || "lead-" + leadId;
  const meta = {
    fbc: str(b.fbc, 400),
    fbp: str(b.fbp, 200),
    event_source_url: str(b.event_source_url, 500),
    client_ip: clientIp(req) || "",
    user_agent: str(req.headers.get("user-agent") || "", 400),
  };

  // 1) → the worker (signed like the /check page's lead)
  const checkHook = env("LEAD_WEBHOOK_URL");
  const url = env("LEAD_META_URL") || (/zebra-check-lead\/?$/.test(checkHook) ? checkHook.replace(/zebra-check-lead\/?$/, "zebra-site-meta") : "");
  const secret = env("WEBHOOK_SECRET");
  if (url) {
    const body = JSON.stringify({ lead_id: leadId, meta, at: new Date().toISOString() });
    const headers = { "Content-Type": "application/json" };
    if (secret) headers["X-Zebra-Signature"] = hmac(secret, body);
    try {
      const r = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(6000) });
      if (!r.ok) console.error("lead-meta: worker responded", r.status);
    } catch (e) { console.error("lead-meta: worker request failed", e?.message); }
  } else console.error("lead-meta: no worker URL");

  // 2) server-side Lead to Meta (same event id as the browser Pixel)
  const phone = String(b.phone || "").replace(/\D/g, "");
  const email = str(b.email, 100).toLowerCase();
  const [firstName, ...rest] = str(b.full_name, 80).split(/\s+/);
  try {
    await sendCapi({
      eventName: "Lead", eventId, eventSourceUrl: meta.event_source_url, req, fbp: meta.fbp, fbc: meta.fbc,
      user: { phone: /^05\d{8}$/.test(phone) ? phone : "", email: /@/.test(email) ? email : "", firstName: firstName || "", lastName: rest.join(" "), externalId: leadId },
      contentName: "site_form",
    });
  } catch (e) { console.error("lead-meta: CAPI Lead failed", e?.message); }

  return json(200, { ok: true }, origin);
};
