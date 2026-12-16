import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Rows, { DollarDeployMark, Mark } from "@/components/Rows";
import { experience, groups } from "@/lib/projects";
import { listed, projectHref } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description: "Product design at DollarDeploy, browser extensions that redesign sites people use daily, and tools.",
};

const marks: Record<string, React.ReactNode> = {
  DollarDeploy: <DollarDeployMark />,
  Vexatec: <Mark label="Vexatec">V</Mark>,
};

export default function Portfolio() {
  return (
    <>
      <PageHead title="Work" lede="Product design at DollarDeploy, redesigns of sites people use every day, and tools I build for myself and others." />

      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows items={experience.map((e) => ({ name: e.company, mark: marks[e.company], note: e.role, meta: e.years, href: e.href }))} />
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
