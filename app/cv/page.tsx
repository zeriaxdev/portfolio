import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { siBun, siDocker, siFigma, siGit, siGnubash, siGo, siLinux, siNextdotjs, siNodedotjs, siPython, siReact, siRust, siSwift, siTypescript } from "simple-icons";
import { orgMarks } from "@/components/Background";
import { ContactMark } from "@/components/Marks";
import PrintButton from "@/components/PrintButton";
import { cv, type CvEntry } from "@/lib/cv";
import { listed } from "@/lib/work";

export const metadata: Metadata = pageMeta({
  title: "CV",
  description: "CV of Egor Gaynutdinov: product designer at DollarDeploy in Helsinki.",
  path: "/cv",
  image: "/cv/opengraph-image",
});

const ICONS: Record<string, { path: string; hex: string }> = {
  figma: siFigma, typescript: siTypescript, react: siReact, nextdotjs: siNextdotjs, nodedotjs: siNodedotjs, bun: siBun,
  rust: siRust, go: siGo, swift: siSwift, python: siPython, git: siGit, linux: siLinux, docker: siDocker, gnubash: siGnubash,
};

/* Brand colour where it reads on paper; the text colour where the brand is
   black or white (Next.js, Rust, Bun) or reads oddly as a silhouette (Linux). */
const MONO = new Set(["linux"]);
function brandFill(key: string, hex: string) {
  if (MONO.has(key)) return "currentColor";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.08 || lum > 0.85 ? "currentColor" : `#${hex}`;
}

/** Figma's own five-shape logo; Simple Icons only has a one-colour silhouette. */
function FigmaLogo() {
  return (
    <svg viewBox="0 0 38 57" aria-hidden>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
    </svg>
  );
}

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
                    {i.icon === "figma" ? <FigmaLogo /> : i.icon && ICONS[i.icon] && (
                      <svg viewBox="0 0 24 24" aria-hidden><path d={ICONS[i.icon].path} fill={brandFill(i.icon, ICONS[i.icon].hex)} /></svg>
                    )}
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
