import type { NextRequest } from "next/server";

/** Server-only helpers shared by the API routes that email Shahar. */

const ALLOWED_ORIGINS = ["https://shahar-ashkenazi.com", "https://www.shahar-ashkenazi.com"];

/** Same-site browser requests only (plus Vercel previews and local dev, for testing). */
export function isAllowedOrigin(req: NextRequest) {
  const origin = req.headers.get("origin") ?? "";
  const referer = req.headers.get("referer") ?? "";
  return (
    ALLOWED_ORIGINS.some((o) => origin === o || referer.startsWith(o)) ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.NODE_ENV === "development"
  );
}

/** Personal-link code: `?r=<code>` in a tailored CV, e.g. `papaya`. */
export const REF_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;

const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|embedly|pingdom/i;

export function isBot(req: NextRequest) {
  return BOT_RE.test(req.headers.get("user-agent") ?? "");
}

/** Alerts go out only for visitors whose IP is in Israel (Vercel geo header). */
export function isIsrael(country: string) {
  return country.trim().toUpperCase() === "IL";
}

export function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** When / where / what device, from Vercel's request headers. */
export function visitorMeta(req: NextRequest) {
  const time = new Date().toLocaleString("en-IL", {
    timeZone: "Asia/Jerusalem",
    dateStyle: "full",
    timeStyle: "short",
  });
  const h = (k: string) => {
    const v = req.headers.get(k);
    try {
      return v ? decodeURIComponent(v) : "";
    } catch {
      return v ?? "";
    }
  };
  const city = h("x-vercel-ip-city");
  const country = h("x-vercel-ip-country");
  const location = [city, country].filter(Boolean).join(", ") || "Unknown";
  const ua = req.headers.get("user-agent") ?? "";
  const device = /mobile|android|iphone|ipad/i.test(ua) ? "Mobile" : "Desktop";
  const browser =
    (/Edg\//.test(ua) && "Edge") ||
    (/Chrome\//.test(ua) && "Chrome") ||
    (/Firefox\//.test(ua) && "Firefox") ||
    (/Safari\//.test(ua) && "Safari") ||
    "Unknown";
  return { time: `${time} (Israel)`, location, city, country, device: `${device} · ${browser}` };
}

/** The monospace key/value email both alerts use. */
export function tableEmail(title: string, intro: string, rows: [string, string][]) {
  return `
    <div style="font-family: monospace; background: #f9f9f9; padding: 32px; max-width: 560px; border-radius: 8px;">
      <h2 style="margin: 0 0 8px; font-size: 20px;">${esc(title)}</h2>
      <p style="margin: 0 0 24px; color: #555;">${esc(intro)}</p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${rows
          .map(
            ([k, v]) => `<tr>
          <td style="padding: 8px 0; color: #888; width: 110px; vertical-align: top;">${esc(k)}</td>
          <td style="padding: 8px 0; color: #222; white-space: pre-wrap;">${esc(v)}</td>
        </tr>`
          )
          .join("")}
      </table>
    </div>`;
}
