import { Resend } from "resend";
import { NextResponse, NextRequest } from "next/server";
import { isAllowedOrigin, isIsrael, REF_RE, tableEmail, visitorMeta } from "@/lib/serverMeta";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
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
  const source = field(body.source, 20) || "hero";
  const ref = field(body.ref, 40).toLowerCase();

  if (!name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter your name and a valid email." }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    // RESEND_API_KEY is set for Production only, so Vercel previews land here.
    return NextResponse.json({ error: "Could not send right now - please email me directly." }, { status: 503 });
  }

  const meta = visitorMeta(req);
  // Shahar only wants alerts for people in Israel; others get the normal
  // "sent" response but no email.
  if (!isIsrael(meta.country)) return NextResponse.json({ ok: true });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: "ashkenazi1997@gmail.com",
    replyTo: email,
    subject: `📄 CV request - ${name}${REF_RE.test(ref) ? ` (via ${ref} link)` : ""}`,
    html: tableEmail("📄 New CV request", `Hit reply to answer ${name} directly with the tailored CV.`, [
      ["Name", name],
      ["Email", email],
      ["Personal link", REF_RE.test(ref) ? `?r=${ref}` : "None (general visit)"],
      ["Time", meta.time],
      ["Location", meta.location],
      ["Device", meta.device],
      ["Button", source],
    ]),
  });

  if (error) {
    return NextResponse.json({ error: "Could not send right now - please email me directly." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
