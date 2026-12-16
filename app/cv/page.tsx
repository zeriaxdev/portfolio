import type { Metadata } from "next";
import { siBun, siDocker, siFigma, siGit, siGnubash, siGo, siLinux, siNextdotjs, siNodedotjs, siPython, siReact, siRust, siSwift, siTypescript } from "simple-icons";
import { orgMarks } from "@/components/Background";
import { ContactMark } from "@/components/Marks";
import PrintButton from "@/components/PrintButton";
import { cv, type CvEntry } from "@/lib/cv";
import { listed } from "@/lib/work";

export const metadata: Metadata = {
  title: "CV",
  description: "CV of Egor Gaynutdinov: product designer at DollarDeploy in Helsinki.",
};

const ICONS: Record<string, { path: string }> = {
  figma: siFigma, typescript: siTypescript, react: siReact, nextdotjs: siNextdotjs, nodedotjs: siNodedotjs, bun: siBun,
  rust: siRust, go: siGo, swift: siSwift, python: siPython, git: siGit, linux: siLinux, docker: siDocker, gnubash: siGnubash,
};

/** Harvard order, site look: organisation and place, then role and dates, then points. */
function Entries({ items }: { items: CvEntry[] }) {
  return (
    <ul className="cv-entries">
      {items.map((e) => (
        <li key={e.org}>
          <div className="cv-row"><span>{orgMarks[e.org.split(" ")[0]]}{e.org}</span><span className="muted">{e.place}</span></div>
          <div className="cv-row muted"><span>{e.role}</span><span className="tabular">{e.dates}</span></div>
          {e.points && <ul className="cv-points">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="cv-section">
      <h2 className="cv-heading">{title}</h2>
      {children}
    </section>
  );
}

export default function CvPage() {
  const projects = listed.filter((p) => p.featured);
  return (
    <div className="cv">
      <header className="cv-head">
        <h1>{cv.name}</h1>
        <p className="muted">{cv.headline}</p>
        <p className="cv-contact">
          {cv.contact.map((c) => <a key={c.label} className="t-link" href={c.href}><ContactMark icon={c.label.toLowerCase()} label="" />{c.value}</a>)}
        </p>
        <div className="cv-actions"><PrintButton /></div>
      </header>

      <Section title="Experience"><Entries items={cv.experience} /></Section>

      <Section title="Selected projects">
        <ul className="cv-entries">
          {projects.map((p) => (
            <li key={p.slug} className="cv-row"><span>{p.name} <span className="muted">— {p.note}</span></span><span className="muted">{p.kind}</span></li>
          ))}
        </ul>
      </Section>

      <Section title="Education"><Entries items={cv.education} /></Section>

      <Section title="Skills">
        <dl className="cv-skills">
          {cv.skills.map((s) => (
            <div key={s.label}>
              <dt className="muted">{s.label}</dt>
              <dd>
                {s.items.map((i) => (
                  <span key={i.name} className="cv-skill">
                    {i.icon && ICONS[i.icon] && <svg viewBox="0 0 24 24" aria-hidden><path d={ICONS[i.icon].path} /></svg>}
                    {i.name}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
