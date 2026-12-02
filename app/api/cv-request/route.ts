import { Resend } from "resend";
import { NextResponse, NextRequest } from "next/server";

const ALLOWED_ORIGINS = ["https://shahar-ashkenazi.com", "https://www.shahar-ashkenazi.com"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function field(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin") ?? "";
  const referer = req.headers.get("referer") ?? "";
  const isAllowed =
    ALLOWED_ORIGINS.some((o) => origin === o || referer.startsWith(o)) ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.NODE_ENV === "development";

  if (!isAllowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked, send nothing.
  if (field(body.website, 200)) return NextResponse.json({ ok: true });

  const name = field(body.name, 100);
  const email = field(body.email, 200);
  const company = field(body.company, 120);
  const role = field(body.role, 120);
  const message = field(body.message, 1500);
  const source = field(body.source, 20) || "hero";

  if (!name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter your name and a valid email." }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const now = new Date().toLocaleString("en-IL", {
    timeZone: "Asia/Jerusalem",
    dateStyle: "full",
    timeStyle: "short",
  });
  const city = req.headers.get("x-vercel-ip-city") ?? "";
  const country = req.headers.get("x-vercel-ip-country") ?? "";
  const location = [city && decodeURIComponent(city), country].filter(Boolean).join(", ") || "Unknown";

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Company", company || "-"],
    ["Role", role || "-"],
    ["Message", message || "-"],
    ["Time", `${now} (Israel)`],
    ["Location", location],
    ["Button", source],
  ];

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: "ashkenazi1997@gmail.com",
    replyTo: email,
    subject: `📄 CV request - ${name}${company ? ` (${company})` : ""}`,
    html: `
      <div style="font-family: monospace; background: #f9f9f9; padding: 32px; max-width: 560px; border-radius: 8px;">
        <h2 style="margin: 0 0 8px; font-size: 20px;">📄 New CV request</h2>
        <p style="margin: 0 0 24px; color: #555;">Hit reply to answer ${esc(name)} directly with the tailored CV.</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          ${rows
            .map(
              ([k, v]) => `<tr>
            <td style="padding: 8px 0; color: #888; width: 110px; vertical-align: top;">${k}</td>
            <td style="padding: 8px 0; color: #222; white-space: pre-wrap;">${esc(v)}</td>
          </tr>`
            )
            .join("")}
        </table>
      </div>
    `,
  });

  if (error) {
    return NextResponse.json({ error: "Could not send right now - please email me directly." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
