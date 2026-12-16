import type { Metadata } from "next";
import PrintButton from "@/components/PrintButton";
import { cv, type CvEntry } from "@/lib/cv";
import { listed } from "@/lib/work";

export const metadata: Metadata = {
  title: "CV",
  description: "CV of Egor Gaynutdinov: product designer at DollarDeploy in Helsinki.",
};

function Entries({ items }: { items: CvEntry[] }) {
  return (
    <ul className="cv-list">
      {items.map((e) => (
        <li key={e.org}>
          <div className="cv-line">
            <span>{e.org}</span>
            <span className="muted">{e.role}</span>
            <span className="muted tabular">{e.dates}</span>
          </div>
          {e.points && (
            <ul className="cv-points">
              {e.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function CvPage() {
  const projects = listed.filter((p) => p.featured);
  return (
    <div className="cv">
      <header className="page-head">
        <h1>{cv.name}</h1>
        <p className="page-lede">{cv.headline}</p>
        <p className="cv-contact">
          {cv.contact.map((c) => (
            <a key={c.label} className="t-link" href={c.href}>{c.value}</a>
          ))}
        </p>
        <div className="cv-actions"><PrintButton /></div>
      </header>

      <section className="section">
        <h2 className="section-label">Experience</h2>
        <Entries items={cv.experience} />
      </section>

      <section className="section">
        <h2 className="section-label">Selected projects</h2>
        <ul className="cv-list">
          {projects.map((p) => (
            <li key={p.slug}>
              <span>{p.name}</span>
              <span className="muted">{p.note}</span>
              <span className="muted">{p.kind}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2 className="section-label">Education</h2>
        <Entries items={cv.education} />
      </section>

      <section className="section">
        <h2 className="section-label">Skills</h2>
        <dl className="cv-skills">
          {cv.skills.map((s) => (
            <div key={s.label}><dt className="muted">{s.label}</dt><dd>{s.value}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
