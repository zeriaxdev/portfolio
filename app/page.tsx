import Link from "next/link";
import { projects } from "@/lib/projects";
import { notes } from "@/lib/work";

const featured = projects.filter((p) => p.featured);

type Item = { name: string; href: string; note: string; external?: boolean; meta?: string };

const work: Item[] = featured.map((p) => ({
  name: p.name,
  href: p.overview ? `/portfolio/${p.slug}` : p.href,
  note: notes[p.name] ?? p.description,
  external: !p.overview,
}));

const contact = [
  { label: "Email", value: "contact@zeriax.com", href: "mailto:contact@zeriax.com" },
  { label: "GitHub", value: "github.com/zeriaxdev", href: "https://github.com/zeriaxdev" },
  { label: "X", value: "x.com/zeriaxdev", href: "https://x.com/@zeriaxdev" },
  { label: "LinkedIn", value: "linkedin.com/in/egor-gaynutdinov", href: "https://www.linkedin.com/in/egor-gaynutdinov/" },
  { label: "Location", value: "Finland", href: "" },
];

export default function Home() {
  return (
    <div className="index-page">
      <header className="index-head">
        <p className="index-name">zeriax</p>
        <p className="index-bio">
          Software engineer &amp; product designer.
          <span className="index-bio-muted"> Building web apps, CLI tools, and small utilities.</span>
        </p>
      </header>

      <section className="index-section" aria-labelledby="work">
        <ul className="index-list">
          {work.map((item) => {
            const inner = (
              <>
                <div className="index-item-top">
                  <span className="index-item-name">{item.name}{item.external ? <span className="index-arrow"> ↗</span> : null}</span>
                  {item.meta ? <span className="index-item-meta">{item.meta}</span> : null}
                </div>
                <p className="index-item-note">{item.note}</p>
              </>
            );
            return (
              <li key={item.name} className="index-item">
                {item.external ? (
                  <a className="index-item-link" href={item.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                ) : (
                  <Link className="index-item-link" href={item.href}>{inner}</Link>
                )}
              </li>
            );
          })}
        </ul>
        <p className="index-more"><Link className="t-link" href="/portfolio">All work</Link></p>
      </section>

      <section className="index-section" aria-labelledby="contact-label">
        <p id="contact-label" className="index-section-label">Contact</p>
        <dl className="index-contact">
          {contact.map((c) => (
            <div key={c.label} className="index-contact-row">
              <dt>{c.label}</dt>
              <dd>
                {c.href ? (
                  <a className="t-link" href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel={c.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>
                    {c.value}
                  </a>
                ) : (
                  c.value
                )}
              </dd>
            </div>
          ))}
          <div className="index-contact-row">
            <dt>PGP</dt>
            <dd><a className="t-link" href="/pgpkey.txt">F915 0CF8 ↓</a></dd>
          </div>
        </dl>
      </section>

      <footer className="index-foot">
        <p>© {new Date().getFullYear()} zeriax</p>
      </footer>
    </div>
  );
}
