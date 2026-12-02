import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";
import FloatingCV from "@/components/FloatingCV";
import CVRequestModal from "@/components/CVRequest";
import VisitTracker from "@/components/VisitTracker";
import ScrollProgress from "@/components/ScrollProgress";
import SectionProgress from "@/components/SectionProgress";
import type { ProjectKey } from "@/lib/projects";

const Projects = dynamic(() => import("@/components/Projects"));
const Experience = dynamic(() => import("@/components/Experience"));
const Education = dynamic(() => import("@/components/Education"));
const Skills = dynamic(() => import("@/components/Skills"));
const Contact = dynamic(() => import("@/components/Contact"));

/**
 * The whole page. Rendered by both `/` and `/projects/[slug]` - the only
 * difference is whether a case study starts open.
 */
export default function SiteShell({
  initialProject = null,
}: {
  initialProject?: ProjectKey | null;
}) {
  return (
    <>
      <ScrollProgress />
      <SectionProgress />
      <Navbar />
      <main id="top">
        <Hero />
        <Projects initialProject={initialProject} />
        <Experience />
        <Education />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <MobileNav />
      <FloatingCV />
      <CVRequestModal />
      <VisitTracker />
    </>
  );
}
