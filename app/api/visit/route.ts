import { Resend } from "resend";
import { NextResponse, NextRequest } from "next/server";
import { isAllowedOrigin, isBot, REF_RE, tableEmail, visitorMeta } from "@/lib/serverMeta";

/**
 * Personal-link visit alert. Each tailored CV links to `/?r=<company>`;
 * VisitTracker posts here once per browser session per code, and Shahar
 * gets an email: which company's link was opened, when, from where.
 *
 * Link unfurlers (WhatsApp, Gmail, LinkedIn previews) never run the page's
 * JS, so they can't trigger this; obvious bots are dropped as well.
 */
export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (isBot(req)) return NextResponse.json({ ok: true });

  const body = await req.json().catch(() => null);
  const ref = typeof body?.ref === "string" ? body.ref.trim().toLowerCase() : "";
  if (!REF_RE.test(ref)) {
    return NextResponse.json({ error: "Invalid ref" }, { status: 400 });
  }
  const path = typeof body?.path === "string" ? body.path.slice(0, 120) : "/";
  let cameFrom = "Direct (typed or opened from the CV file)";
  if (typeof body?.referrer === "string" && body.referrer) {
    try {
      cameFrom = new URL(body.referrer).hostname;
    } catch {
      /* keep default */
    }
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const meta = visitorMeta(req);
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: "ashkenazi1997@gmail.com",
    subject: `👀 Portfolio opened - ${ref}`,
    html: tableEmail("👀 Someone opened your personal link", `The link from the "${ref}" CV was opened.`, [
      ["Link", `?r=${ref}`],
      ["Time", meta.time],
      ["Location", meta.location],
      ["Device", meta.device],
      ["Came from", cameFrom],
      ["Page", path],
    ]),
  });

  if (error) return NextResponse.json({ error: "Send failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
