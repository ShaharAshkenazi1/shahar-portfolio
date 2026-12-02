"use client";

import { useEffect } from "react";

/**
 * Personal links: a tailored CV links to `/?r=<company>`. On the first page
 * load of a browser session with that code, tell /api/visit (which emails
 * Shahar). The code is kept for the session so a later CV request can say
 * which company's link the visitor came in through.
 */
const REF_KEY = "portfolio-ref";
const REF_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;

export function getVisitRef() {
  try {
    return sessionStorage.getItem(REF_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function VisitTracker() {
  useEffect(() => {
    const ref = (new URLSearchParams(window.location.search).get("r") ?? "").trim().toLowerCase();
    if (!REF_RE.test(ref)) return;

    try {
      sessionStorage.setItem(REF_KEY, ref);
      const sentKey = `${REF_KEY}-sent:${ref}`;
      if (sessionStorage.getItem(sentKey)) return; // reloads don't re-alert
      sessionStorage.setItem(sentKey, "1");
    } catch {
      /* storage blocked: still send once for this load */
    }

    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref, path: window.location.pathname, referrer: document.referrer }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return null;
}
