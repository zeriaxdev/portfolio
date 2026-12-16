import Link from "next/link";
import Rows, { DollarDeployMark, Mark } from "@/components/Rows";
import { experience } from "@/lib/projects";
import { contact, listed, projectHref } from "@/lib/work";

const marks: Record<string, React.ReactNode> = {
  DollarDeploy: <DollarDeployMark />,
  Vexatec: <Mark label="Vexatec">V</Mark>,
};

export default function Home() {
  return (
    <>
      <header className="page-head">
        <p>Product designer at DollarDeploy and electrical engineering student in Helsinki.</p>
        <p className="page-lede">I design interfaces and build the tools behind them.</p>
      </header>

      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows
          items={experience.map((e) => ({
            name: e.company,
            mark: marks[e.company],
            note: e.role,
            meta: e.years,
            href: e.href,
          }))}
        />
      </section>

      <section className="section" aria-labelledby="work">
        <h2 id="work" className="section-label">Selected work</h2>
        <Rows
          items={listed
            .filter((p) => p.featured)
            .map((p) => ({ name: p.name, note: p.note, meta: p.kind, href: projectHref(p) }))}
        />
        <p className="section-more"><Link className="t-link" href="/portfolio">All work</Link></p>
      </section>

      <section className="section" aria-labelledby="contact">
        <h2 id="contact" className="section-label">Contact</h2>
        <Rows items={contact.slice(0, 4).map((c) => ({ name: c.label, note: c.handle, href: c.href }))} />
        <p className="section-more"><Link className="t-link" href="/socials">More ways</Link></p>
      </section>
    </>
  );
}
