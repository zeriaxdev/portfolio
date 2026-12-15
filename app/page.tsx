import Link from "next/link";
import { notes } from "@/lib/work";
import { projects } from "@/lib/projects";

const writing = [
  // Add posts here when published.
];

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  return (
    <div className="span-all index-page">
      <header className="index-head">
        <p className="t-label">Zeriax / Egor Gaynutdinov</p>
        <h1 className="index-title">Software engineer and product designer.</h1>
        <p className="index-lede">
          I build web apps, CLI tools, and small utilities. Part-time product designer at{" "}
          <a className="t-link" href="https://dollardeploy.com" target="_blank" rel="noopener noreferrer">DollarDeploy</a>.
          Based in Finland.
        </p>
      </header>

      <section className="index-section" aria-labelledby="work">
        <div className="index-section-head">
          <h2 id="work" className="t-label">Work</h2>
        </div>
        <ul className="rows">
          {featured.map((p) => (
            <li key={p.name}>
              {p.overview ? (
                <Link href={`/portfolio/${p.slug}`} className="row-link">
                  <span className="row-main">{p.name}</span>
                  <span className="row-side">{notes[p.name] ?? p.description}</span>
                </Link>
              ) : (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="row-link">
                  <span className="row-main">{p.name}</span>
                  <span className="row-side">{notes[p.name] ?? p.description}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="index-more">
          <Link className="t-link" href="/portfolio">All projects</Link>
        </p>
      </section>

      <section className="index-section" aria-labelledby="contact">
        <div className="index-section-head">
          <h2 id="contact" className="t-label">Contact</h2>
        </div>
        <ul className="rows">
          <li><a className="row-link" href="mailto:contact@zeriax.com"><span className="row-main">Email</span><span className="row-side">contact@zeriax.com</span></a></li>
          <li><a className="row-link" href="https://github.com/zeriaxdev" target="_blank" rel="noopener noreferrer"><span className="row-main">GitHub</span><span className="row-side">@zeriaxdev</span></a></li>
          <li><a className="row-link" href="https://x.com/@zeriaxdev" target="_blank" rel="noopener noreferrer"><span className="row-main">X</span><span className="row-side">@zeriaxdev</span></a></li>
          <li><Link className="row-link" href="/socials"><span className="row-main">Elsewhere</span><span className="row-side">Socials, PGP, SSH</span></Link></li>
        </ul>
      </section>
    </div>
  );
}
