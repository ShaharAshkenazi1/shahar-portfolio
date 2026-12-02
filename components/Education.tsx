"use client";

import { motion } from "framer-motion";
import { useDesktopPointer } from "@/lib/pointer";

const view = { once: true, margin: "-80px" as const };
const t = { duration: 0.55, ease: "easeOut" as const };
const hoverLift = { y: -5, transition: { type: "spring" as const, stiffness: 300, damping: 20 } };

const LANGUAGES = [
  { name: "Hebrew", level: "Native" },
  { name: "English", level: "Full Professional Proficiency" },
];

export default function Education() {
  const isDesktop = useDesktopPointer();

  return (
    <section id="education">
      <div className="wrap">
        <motion.div
          className="sec-head"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={t}
          viewport={view}
        >
          <div className="label accent">03 / Education</div>
          <h2>Education &amp; Languages</h2>
        </motion.div>

        <div className="sec-body">
          <div />
          <div className="exp-list">
            <motion.div
              className="exp-row exp-row--secondary"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={isDesktop ? hoverLift : undefined}
              transition={{ ...t, delay: 0.05 }}
              viewport={view}
            >
              <div className="when">Oct 2022 - Oct 2025</div>
              <div>
                <h3 className="who">B.Sc. in Information Systems</h3>
                <div className="where">The Academic College of Tel Aviv-Yaffo</div>
                <p className="gist">Specialization: Digital Innovation</p>
              </div>
            </motion.div>

            <motion.div
              className="exp-row exp-row--secondary"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={isDesktop ? hoverLift : undefined}
              transition={{ ...t, delay: 0.12 }}
              viewport={view}
            >
              <div className="when">Languages</div>
              <div>
                <ul className="bullets">
                  {LANGUAGES.map((l) => (
                    <li key={l.name}>
                      <strong>{l.name}</strong> - {l.level}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
