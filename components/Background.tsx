import type { ReactNode } from "react";
import { DollarDeployMark, OmniaMark, Startup100Mark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { education, experience } from "@/lib/projects";

/** Logos by organisation name (or its first word, for "DollarDeploy (Wizecore Oy)"). */
export const orgMarks: Record<string, ReactNode> = {
  DollarDeploy: <DollarDeployMark />,
  Startup100: <Startup100Mark />,
  Omnia: <OmniaMark />,
};

/** Experience and Education, shared by Home and Work. */
export default function Background() {
  return (
    <div className="rows-group">
      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows items={experience.map((e) => ({ name: e.company, mark: orgMarks[e.company], note: e.role, meta: e.years, href: e.href }))} />
      </section>
      <section className="section" aria-labelledby="education">
        <h2 id="education" className="section-label">Education</h2>
        <Rows items={education.map((e) => ({ name: e.school, mark: orgMarks[e.school], note: e.course, meta: e.years, href: e.href }))} />
      </section>
    </div>
  );
}
