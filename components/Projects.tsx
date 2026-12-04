"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionTemplate,
  useSpring,
} from "framer-motion";
import { isDesktopPointer } from "@/lib/pointer";
import { useMagnetic } from "@/lib/useMagnetic";
import {
  PROJECTS,
  projectKeyFromPath,
  type ProjectKey,
} from "@/lib/projects";

const view = { once: true, margin: "-60px" as const };
const t = { duration: 0.55, ease: "easeOut" as const };

const MAX_TILT = 9;

function useCardTilt(ref: React.RefObject<HTMLButtonElement | null>) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rx, { stiffness: 280, damping: 28 });
  const rotateY = useSpring(ry, { stiffness: 280, damping: 28 });
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.4), transparent 60%)`;

  const onMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDesktopPointer()) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rx.set((0.5 - py) * MAX_TILT * 2);
    ry.set((px - 0.5) * MAX_TILT * 2);
    gx.set(px * 100);
    gy.set(py * 100);
  };

  const onMouseEnter = () => {
    if (isDesktopPointer()) glareOpacity.set(1);
  };

  const onMouseLeave = () => {
    rx.set(0);
    ry.set(0);
    glareOpacity.set(0);
  };

  return { rotateX, rotateY, glareBackground, glareOpacity, onMouseMove, onMouseEnter, onMouseLeave };
}

function ProjectModal({
  projectKey,
  onClose,
}: {
  projectKey: ProjectKey;
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const closingRef = useRef(false);
  const touchStartY = useRef(0);
  const modalInnerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const project = PROJECTS[projectKey];

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setVisible(false);
    setTimeout(onClose, 350);
  }, [onClose]);

  useEffect(() => {
    let innerRaf = 0;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(() => {
        setVisible(true);
        closeButtonRef.current?.focus();
      });
    });
    document.body.classList.add("modal-open");

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(outerRaf);
      cancelAnimationFrame(innerRaf);
    };
  }, [handleClose]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const delta = e.touches[0].clientY - touchStartY.current;
    if (delta > 120 && (modalInnerRef.current?.scrollTop ?? 0) <= 0) handleClose();
  };

  return (
    <div
      className={`modal-root is-open${visible ? " is-visible" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
    >
      <div className="modal-backdrop" onClick={handleClose} />
      <div className="modal" role="document">
        <button
          ref={closeButtonRef}
          className="modal-close"
          type="button"
          aria-label="Close"
          onClick={handleClose}
        >
          <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M1 1l12 12M13 1L1 13"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="modal-inner" ref={modalInnerRef}>
          <header className="modal-head">
            <div className="label accent">{project.eyebrow}</div>
            <h2 id="modal-title">{project.title}</h2>
            <p className="modal-tagline">{project.tagline}</p>
          </header>

          <div className="modal-meta">
            {project.meta.map((m) => (
              <div key={m.label}>
                <div className="mm-label">{m.label}</div>
                <div className="mm-val">{m.val}</div>
              </div>
            ))}
          </div>

          <div className="modal-gallery">
            {project.gallery.map((g, i) => (
              <div key={i} className="gallery-slot">
                <span className="gs-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {g.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.img} alt={g.label} />
                ) : (
                  <span className="gs-label">
                    {g.label}
                    <br />
                    <span style={{ opacity: 0.6 }}>drop screenshot</span>
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="modal-body">
            <div>
              {project.sections.map((s) => (
                <div key={s.title} className="modal-section">
                  <h4>{s.title}</h4>
                  {s.body.map((html, i) => (
                    <div
                      key={i}
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            className="modal-close-bottom"
            type="button"
            onClick={handleClose}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Projects({
  initialProject = null,
}: {
  /** Set when rendered from /projects/[slug] so the case study opens on load. */
  initialProject?: ProjectKey | null;
}) {
  const [openProject, setOpenProject] = useState<ProjectKey | null>(initialProject);
  const gridRef = useRef<HTMLDivElement>(null);
  const gridInView = useInView(gridRef, { once: true, margin: "-100px" });
  const ctaClass = `card-cta-btn magnetic${gridInView ? " cta-pulse-once" : ""}`;

  const cardRefA = useRef<HTMLButtonElement>(null);
  const cardRefB = useRef<HTMLButtonElement>(null);
  const tiltA = useCardTilt(cardRefA);
  const tiltB = useCardTilt(cardRefB);
  const ctaRefA = useMagnetic<HTMLSpanElement>(0.3, 50);
  const ctaRefB = useMagnetic<HTMLSpanElement>(0.3, 50);

  // Back/forward: derive the open case study from the URL the browser restored.
  useEffect(() => {
    const onPopState = () => {
      setOpenProject(projectKeyFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openModal = useCallback((key: ProjectKey) => {
    // Native pushState is router-integrated in the App Router: it updates the
    // URL (so the case study is linkable) without re-rendering the page.
    window.history.pushState({ modal: key }, "", `/projects/${key}`);
    setOpenProject(key);
  }, []);

  const closeModal = useCallback(() => {
    if (window.history.state?.modal) {
      // We pushed this entry, so going back restores the previous URL.
      window.history.back();
    } else {
      // Landed straight on /projects/<slug> (e.g. a CV link) - there is no
      // entry behind us, so rewrite the URL in place instead of leaving.
      window.history.replaceState(null, "", "/");
      setOpenProject(null);
    }
  }, []);

  return (
    <section id="projects">
      <div className="wrap">
        <motion.div
          className="sec-head"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={t}
          viewport={{ once: true, margin: "-80px" }}
        >
          <div className="label accent">01 / Projects</div>
          <h2>Personal projects</h2>
        </motion.div>

        <div className="sec-body">
          <div />
          <div className="work-grid" ref={gridRef}>

            <motion.button
              ref={cardRefA}
              className="card card-clickable"
              type="button"
              aria-label="View HeadUp case study"
              onClick={() => {
                sendGAEvent("event", "case_study_opened", { project: "headup" });
                openModal("headup");
              }}
              onMouseMove={tiltA.onMouseMove}
              onMouseEnter={tiltA.onMouseEnter}
              onMouseLeave={tiltA.onMouseLeave}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, transition: { duration: 0.25, ease: "easeOut" } }}
              transition={{ ...t, delay: 0.05 }}
              viewport={view}
              style={{ rotateX: tiltA.rotateX, rotateY: tiltA.rotateY, transformPerspective: 900 }}
            >
              <motion.span
                className="card-glare"
                aria-hidden="true"
                style={{ background: tiltA.glareBackground, opacity: tiltA.glareOpacity }}
              />
              <div className="card-top">
                <h3 className="card-name">HeadUp</h3>
                <span className="card-when">Nov 2025 - Mar 2026</span>
              </div>
              <div className="card-context">Cherry Seed · Reichman University</div>
              <p className="card-desc">
                An Android app that detects <strong>unhealthy smartphone posture</strong> in real time and nudges users to correct it.
                Pivoted from consumer to <strong>B2B wellness</strong>.
              </p>
              <div className="card-stack">
                <span className="pill">Product manager</span>
                <span className="pill">Android</span>
                <span className="pill">Kotlin</span>
                <span className="pill">Phone sensors</span>
                <span className="pill">B2C → B2B</span>
              </div>
              <span ref={ctaRefA} className={ctaClass}>
                View case study <span className="arr">↗</span>
              </span>
            </motion.button>

            <motion.button
              ref={cardRefB}
              className="card card-clickable"
              type="button"
              aria-label="View Carvertise case study"
              onClick={() => {
                sendGAEvent("event", "case_study_opened", { project: "carvertise" });
                openModal("carvertise");
              }}
              onMouseMove={tiltB.onMouseMove}
              onMouseEnter={tiltB.onMouseEnter}
              onMouseLeave={tiltB.onMouseLeave}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, transition: { duration: 0.25, ease: "easeOut" } }}
              transition={{ ...t, delay: 0.15 }}
              viewport={view}
              style={{ rotateX: tiltB.rotateX, rotateY: tiltB.rotateY, transformPerspective: 900 }}
            >
              <motion.span
                className="card-glare"
                aria-hidden="true"
                style={{ background: tiltB.glareBackground, opacity: tiltB.glareOpacity }}
              />
              <div className="card-top">
                <h3 className="card-name">Carvertise</h3>
                <span className="card-when">2025</span>
              </div>
              <div className="card-context">Personal project</div>
              <p className="card-desc">
                A <strong>geofence-first ad engine</strong> for in-vehicle screens - content loads by region as the car enters it.
                Built solo, end-to-end.
              </p>
              <div className="card-stack">
                <span className="pill">Solo build</span>
                <span className="pill">Android</span>
                <span className="pill">GPS</span>
                <span className="pill">Geofencing</span>
                <span className="pill">JSON config</span>
              </div>
              <span ref={ctaRefB} className={ctaClass}>
                View case study <span className="arr">↗</span>
              </span>
            </motion.button>

          </div>
        </div>
      </div>

      {openProject && (
        <ProjectModal
          projectKey={openProject}
          onClose={closeModal}
        />
      )}
    </section>
  );
}
