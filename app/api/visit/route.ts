import { Resend } from "resend";
import { NextResponse, NextRequest } from "next/server";
import { isAllowedOrigin, isBot, isIsrael, REF_RE, tableEmail, visitorMeta } from "@/lib/serverMeta";

/**
 * Personal-link visits (`/?r=<company>` in each tailored CV).
 *
 * Every signal is recorded in the job-hunter Supabase project through the
 * `record_portfolio_visit` RPC (security definer; the table itself has no
 * public access), which classifies it - data-center city, burst of hits,
 * automated browser -> likely_bot. The job-search session reads the
 * `portfolio_visit_sessions` view: kind = received_by_system | brief_open |
 * human_visit.
 *
 * The RPC decides who is emailed: only an `engaged` visit (scrolled/moved/
 * touched after 5s) that is not likely_bot, at most once per code per 30
 * minutes. On top of that this route emails only visitors in Israel (Shahar's
 * rule, 2026-12-15, PR #11). `load` alone and scanners never email; everything
 * is still recorded in the DB.
 */
const SUPABASE_URL = "https://muuvwkgskdhxtaxbtdmn.supabase.co";
// Publishable key: safe in code. It can only call record_portfolio_visit.
const SUPABASE_KEY = "sb_publishable_iG6KCBqWeMfozsPk8hruZw_YyUOFFly";
const SID_RE = /^[A-Za-z0-9-]{8,64}$/;

type Recorded = { ok?: boolean; likely_bot?: boolean; reason?: string; email?: boolean };

async function record(args: Record<string, unknown>): Promise<Recorded | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/record_portfolio_visit`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as Recorded) : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const ref = typeof body?.ref === "string" ? body.ref.trim().toLowerCase() : "";
  const stage = body?.stage === "engaged" ? "engaged" : "load";
  const sid = typeof body?.sid === "string" && SID_RE.test(body.sid) ? body.sid : "";
  if (!REF_RE.test(ref) || !sid) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const path = typeof body?.path === "string" ? body.path.slice(0, 120) : "/";
  let referrerHost = "";
  if (typeof body?.referrer === "string" && body.referrer) {
    try {
      referrerHost = new URL(body.referrer).hostname;
    } catch {
      /* none */
    }
  }

  const meta = visitorMeta(req);
  const recorded = await record({
    p_code: ref,
    p_session: sid,
    p_stage: stage,
    p_city: meta.city,
    p_country: meta.country,
    p_device: meta.device,
    p_referrer: referrerHost,
    p_path: path,
    p_client_bot: body?.automated === true || isBot(req),
  });

  // `load` is a record only. If the DB was unreachable, still email an
  // `engaged` visit (losing the 30-minute dedupe is better than losing it).
  const shouldEmail =
    stage === "engaged" &&
    (recorded ? recorded.email === true : true) &&
    isIsrael(meta.country) &&
    recorded?.likely_bot !== true;
  if (!shouldEmail) return NextResponse.json({ ok: true });

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const flags: string[] = [];
  const verdict = "Likely human";

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: "ashkenazi1997@gmail.com",
    subject: `👀 Portfolio opened - ${ref} (${verdict.toLowerCase()})${flags.length ? ` ${flags.join(" ")}` : ""}`,
    html: tableEmail(
      "👀 Someone opened your personal link",
      `The link from the "${ref}" CV was opened, and the visitor actually looked around the site.`,
      [
        ["Link", `?r=${ref}`],
        ["Verdict", recorded?.reason ? `${verdict} (${recorded.reason})` : verdict],
        ["Time", meta.time],
        ["Location", meta.location],
        ["Device", meta.device],
        ["Came from", referrerHost || "Direct (typed or opened from the CV file)"],
        ["Page", path],
      ]
    ),
  });

  if (error) return NextResponse.json({ error: "Send failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
