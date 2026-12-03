"use client";

import { useEffect } from "react";

/**
 * Personal links: a tailored CV links to `/?r=<company>`. Two signals per
 * browser session, both sent to /api/visit:
 *
 * - `load`    - as soon as the page opens. ATS / LinkedIn link scanners run a
 *               real headless Chrome, so they produce this one too; the server
 *               records it (a "received by system" receipt when it looks
 *               automated) and never emails for it.
 * - `engaged` - only after a person is clearly there: the page was visible for
 *               ENGAGE_MS *and* they scrolled, moved the mouse, touched or typed.
 *               Scanners load and leave, so this is what emails Shahar.
 *
 * The code is kept for the session so a later CV request can say which
 * company's link the visitor came in through.
 */
const REF_KEY = "portfolio-ref";
const SID_KEY = "portfolio-sid";
const REF_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const ENGAGE_MS = 5000;

export function getVisitRef() {
  try {
    return sessionStorage.getItem(REF_KEY) ?? "";
  } catch {
    return "";
  }
}

function sessionId() {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return crypto.randomUUID();
  }
}

/** true the first time a stage is claimed in this session */
function claim(ref: string, stage: string) {
  try {
    const key = `${REF_KEY}-${stage}:${ref}`;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    /* storage blocked: allow once per page load */
  }
  return true;
}

export default function VisitTracker() {
  useEffect(() => {
    const ref = (new URLSearchParams(window.location.search).get("r") ?? "").trim().toLowerCase();
    if (!REF_RE.test(ref)) return;
    try {
      sessionStorage.setItem(REF_KEY, ref);
    } catch {
      /* ignore */
    }

    const sid = sessionId();
    const send = (stage: "load" | "engaged") =>
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ref,
          stage,
          sid,
          path: window.location.pathname,
          referrer: document.referrer,
          automated: navigator.webdriver === true,
        }),
        keepalive: true,
      }).catch(() => {});

    if (claim(ref, "load")) send("load");
    try {
      if (sessionStorage.getItem(`${REF_KEY}-engaged:${ref}`)) return; // already sent this session
    } catch {
      /* ignore */
    }

    let visibleMs = 0;
    let lastTick = Date.now();
    let interacted = false;
    let done = false;

    const events = ["scroll", "pointermove", "touchstart", "keydown", "click"] as const;
    const cleanup = () => {
      done = true;
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, onInteract));
    };
    const check = () => {
      if (done || !interacted || visibleMs < ENGAGE_MS) return;
      cleanup();
      if (claim(ref, "engaged")) send("engaged");
    };
    function onInteract() {
      interacted = true;
      check();
    }
    const timer = setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === "visible") visibleMs += now - lastTick;
      lastTick = now;
      check();
    }, 500);
    events.forEach((e) => window.addEventListener(e, onInteract, { passive: true }));

    return cleanup;
  }, []);

  return null;
}
