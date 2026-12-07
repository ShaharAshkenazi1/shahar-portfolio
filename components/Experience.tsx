"use client";

import { motion } from "framer-motion";
import { useDesktopPointer } from "@/lib/pointer";

const view = { once: true, margin: "-80px" as const };
const t = { duration: 0.55, ease: "easeOut" as const };
const hoverLift = { y: -5, transition: { type: "spring" as const, stiffness: 300, damping: 20 } };

export default function Experience() {
  const isDesktop = useDesktopPointer();

  return (
    <section id="experience">
      <div className="wrap">
        <motion.div
          className="sec-head"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={t}
          viewport={view}
        >
          <div className="label accent">02 / Experience</div>
          <h2>Where I&apos;ve worked</h2>
        </motion.div>

        <div className="sec-body">
          <div />
          <div className="exp-list">

            <motion.div
              className="exp-row exp-row--primary"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={isDesktop ? hoverLift : undefined}
              transition={{ ...t, delay: 0.05 }}
              viewport={view}
            >
              <div className="when">
                <span className="current-badge">
                  <span className="pulse" />
                  Current
                </span>
                Oct 2024 - Present
              </div>
              <div>
                <h3 className="who">Technical Project Manager</h3>
                <div className="where">Target Systems · Tel Aviv</div>
                <p className="gist">
                  Run delivery for a multi-product digital mental-health SaaS
                  platform built for a health-tech client - from technical
                  specification to near-weekly production releases.
                </p>
                <ul className="bullets">
                  <li>Grew the platform from 1 to 10 enterprise SaaS clients, including health funds and public-sector bodies, scaling from 15 to 750+ superusers and from 85 to 4,000+ end users.</li>
                  <li>Led 5 enterprise client implementations from zero to production, coordinating staging, release timing and client sign-off.</li>
                  <li>Trained client superusers and ran onboarding sessions for new enterprise clients.</li>
                  <li>Own a B2C ADHD product built on the platform for end customers: mapped the customer journey, designed the flows in Figma, tested which features fit users&apos; needs, and track every customer through funnel statuses from first contact to payment.</li>
                  <li>Lead a team of 5 developers across multiple products with a near-weekly production release cadence.</li>
                  <li>Own all third-party integrations - payment processing, email/SMS messaging, video and CRM - from technical specification through QA and production rollout.</li>
                  <li>Manage delivery in Jira across internal R&amp;D and the client&apos;s teams, keeping tickets, priorities and status in sync.</li>
                  <li>Act as the technical focal point between client, customers and R&amp;D, with monthly delivery reports, sprint notes and a shared release timeline.</li>
                  <li>Drove an AI-native development process: AI-assisted workflows with Claude Code for the team and for recurring PM work, plus a ticket template, release checklists and rollback plans adopted by the team and the client.</li>
                </ul>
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
              <div className="when">Jun 2021 - Jun 2022</div>
              <div>
                <h3 className="who">Project Manager</h3>
                <div className="where">Comax ERP</div>
                <ul className="bullets">
                  <li>Led client discovery sessions, analyzed business requirements, and translated them into functional requirements and implementation plans for ERP projects.</li>
                  <li>Managed customer implementation processes, coordinating between clients and cross-functional teams to ensure successful project delivery.</li>
                </ul>
              </div>
            </motion.div>

            <motion.div
              className="exp-row exp-row--secondary"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={isDesktop ? hoverLift : undefined}
              transition={{ ...t, delay: 0.2 }}
              viewport={view}
            >
              <div className="when">2016 - 2019</div>
              <div>
                <h3 className="who">Commando Squad Commander</h3>
                <div className="where">Duvdevan 217 &amp; Mobility Unit 5515 · Israel Defense Forces</div>
                <p className="gist">
                  Commanded a 25-soldier squad through complex operational missions -
                  planning under uncertainty, making the call with incomplete
                  information, and owning outcomes with zero room for a second
                  attempt. Trained and developed soldiers, building execution
                  standards under demanding conditions.
                </p>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
