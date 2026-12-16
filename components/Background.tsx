import type { ReactNode } from "react";
import { DollarDeployMark, OmniaMark, Startup100Mark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { education, experience } from "@/lib/projects";

const marks: Record<string, ReactNode> = {
  DollarDeploy: <DollarDeployMark />,
  Startup100: <Startup100Mark />,
  Omnia: <OmniaMark />,
};

/** Experience and Education, shared by Home and Work. */
export default function Background() {
  return (
    <>
      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows items={experience.map((e) => ({ name: e.company, mark: marks[e.company], note: e.role, meta: e.years, href: e.href }))} />
      </section>
      <section className="section" aria-labelledby="education">
        <h2 id="education" className="section-label">Education</h2>
        <Rows items={education.map((e) => ({ name: e.school, mark: marks[e.school], note: e.course, meta: e.years, href: e.href }))} />
      </section>
    </>
  );
}
