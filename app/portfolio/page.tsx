import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { DollarDeployMark, OmniaMark, Startup100Mark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { education, experience, groups } from "@/lib/projects";
import { listed, projectHref } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description: "Product design at DollarDeploy, and smaller side projects by Egor Gaynutdinov.",
};

const marks: Record<string, React.ReactNode> = {
  DollarDeploy: <DollarDeployMark />,
  Startup100: <Startup100Mark />,
};

export default function Portfolio() {
  return (
    <>
      <PageHead title="Work" lede="Product design at DollarDeploy, and smaller side projects." />

      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows items={experience.map((e) => ({ name: e.company, mark: marks[e.company], note: e.role, meta: e.years, href: e.href }))} />
      </section>

      <section className="section" aria-labelledby="education">
        <h2 id="education" className="section-label">Education</h2>
        <Rows items={education.map((e) => ({ name: e.school, mark: <OmniaMark />, note: e.course, meta: e.years, href: e.href }))} />
      </section>

      {groups.map((g) => (
        <section key={g.id} className="section" aria-labelledby={g.id}>
          <h2 id={g.id} className="section-label">{g.label}</h2>
          <Rows
            items={listed
              .filter((p) => p.group === g.id)
              .map((p) => ({ name: p.name, note: p.note, meta: p.kind, href: projectHref(p) }))}
          />
        </section>
      ))}
    </>
  );
}
