"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";

/**
 * "Request CV" flow. There is no public CV file: Shahar sends a version
 * tailored to the role, so both CV buttons open this form instead and the
 * request is emailed to him by /api/cv-request.
 *
 * Any component opens it with `openCVRequest(source)`; the modal itself is
 * mounted once, in SiteShell.
 */
const OPEN_EVENT = "cv-request:open";

export function openCVRequest(source: string) {
  sendGAEvent("event", "cv_request_opened", { source });
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { source } }));
}

type Status = "idle" | "sending" | "sent" | "error";

export default function CVRequestModal() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const sourceRef = useRef("hero");
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      sourceRef.current = (e as CustomEvent<{ source: string }>).detail?.source ?? "hero";
      setStatus("idle");
      setError("");
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => setOpen(false), 300);
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      setVisible(true);
      firstFieldRef.current?.focus();
    });
    document.body.classList.add("modal-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/cv-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: sourceRef.current }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Something went wrong");
      }
      sendGAEvent("event", "cv_requested", { source: sourceRef.current });
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (!open) return null;

  return (
    <div
      className={`modal-root is-open${visible ? " is-visible" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-request-title"
    >
      <div className="modal-backdrop" onClick={close} />
      <div className="modal modal--narrow" role="document">
        <button className="modal-close" type="button" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <div className="modal-inner">
          <header className="modal-head">
            <div className="label accent">Request CV</div>
            <h2 id="cv-request-title" className="cvr-title">Get my CV</h2>
            <p className="modal-tagline">
              Tell me a bit about the role and I&apos;ll send you the version of my CV
              that fits it - usually within a day.
            </p>
          </header>

          {status === "sent" ? (
            <div className="cvr-done" role="status">
              <p><strong>Thanks - request received.</strong></p>
              <p>I&apos;ll email you my CV shortly.</p>
              <button type="button" className="btn btn-ghost" onClick={close}>Close</button>
            </div>
          ) : (
            <form className="cvr-form" onSubmit={onSubmit}>
              <label>
                <span>Name *</span>
                <input ref={firstFieldRef} name="name" required maxLength={100} autoComplete="name" />
              </label>
              <label>
                <span>Work email *</span>
                <input name="email" type="email" required maxLength={200} autoComplete="email" />
              </label>
              <div className="cvr-row">
                <label>
                  <span>Company</span>
                  <input name="company" maxLength={120} autoComplete="organization" />
                </label>
                <label>
                  <span>Role</span>
                  <input name="role" maxLength={120} placeholder="e.g. Technical Project Manager" />
                </label>
              </div>
              <label>
                <span>Anything else?</span>
                <textarea name="message" rows={3} maxLength={1500} />
              </label>
              {/* honeypot: hidden from people, bots fill it in */}
              <input className="cvr-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

              {status === "error" && <p className="cvr-error" role="alert">{error}</p>}

              <button className="btn btn-cv" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send request"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
