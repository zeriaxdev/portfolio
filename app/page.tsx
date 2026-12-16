import Link from "next/link";
import Clock from "@/components/Clock";
import { AppMark, ContactMark, DollarDeployMark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { experience } from "@/lib/projects";
import { contact, listed, projectHref } from "@/lib/work";

export default function Home() {
  return (
    <>
      <header className="page-head">
        <h1>
          Egor Gaynutdinov, product designer at{" "}
          <a className="t-link" href="https://dollardeploy.com" target="_blank" rel="noopener noreferrer">
            <DollarDeployMark />DollarDeploy
          </a>{" "}
          in Helsinki <span className="muted">(<Clock />)</span>.
        </h1>
        <p className="page-lede">
          I also study electricity and automation alongside upper secondary school, and I’ve been writing code since 2021.
        </p>
      </header>

      <section className="section" aria-labelledby="experience">
        <h2 id="experience" className="section-label">Experience</h2>
        <Rows
          items={experience.map((e) => ({
            name: e.company,
            mark: e.company === "DollarDeploy" ? <DollarDeployMark /> : undefined,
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
            .map((p) => ({
              name: p.name,
              mark: p.logo ? <AppMark light={p.logo.light} dark={p.logo.dark} label="" /> : undefined,
              note: p.note,
              meta: p.kind,
              href: projectHref(p),
            }))}
        />
        <p className="section-more"><Link className="t-link" href="/portfolio">All work</Link></p>
      </section>

      <section className="section" aria-labelledby="contact">
        <h2 id="contact" className="section-label">Contact</h2>
        <Rows
          variant="contact"
          items={contact.slice(0, 4).map((c) => ({ name: c.label, mark: <ContactMark icon={c.icon} label="" />, note: c.handle, href: c.href }))}
        />
      </section>
    </>
  );
}
