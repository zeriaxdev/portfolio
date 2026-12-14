import BarField from "@/components/BarField";
import { Compare, Motion } from "@/components/work/client";
import { A, Console, Row, SpecRow } from "@/components/work/parts";
import { consoles, ddCase, pricingMotion } from "@/lib/work";
import { projects, type Project } from "@/lib/projects";

const moreSlugs = ["solidtime-cli", "mcmove", "k-ruoka-scraper", "mac-schoolmenu"];
const more: Project[] = moreSlugs
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p): p is Project => Boolean(p));

export default function Home() {
  return (
    <div className="span-all">
      <section className="field-hero" aria-label="Introduction">
        <BarField text="zeriax" />
        <div className="field-meta">
          <p className="t-label field-label">Product design / Software engineering</p>
          <p className="t-label field-year">2026</p>
          <p className="field-sub">
            I&apos;m a student and a part-time product designer at DollarDeploy. I also build small
            tools for things people use every day.
          </p>
          <div className="field-actions">
            <A href="#work" className="quiet-btn is-action">See the work</A>
            <A href="mailto:contact@zeriax.com" className="quiet-btn">Email me</A>
          </div>
        </div>
      </section>

      <section id="work" className="work col-wide" aria-labelledby="dd-title">
        <header className="work-head">
          <h2 id="dd-title" className="section-title">DollarDeploy</h2>
          <p className="work-meta">
            Product designer since 2025, working on the landing, pricing, app shell, settings and AI agent.
          </p>
        </header>

        <figure className="work-fig">
          <div className="frame frame-wide">
            <Compare before={ddCase.before} after={ddCase.after} w={2000} h={1250} />
          </div>
          <Row name="Landing" href={ddCase.landing} note={ddCase.landingNote} />
        </figure>

        <figure className="work-fig">
          <div className="frame frame-wide">
            <Motion {...pricingMotion} />
          </div>
          <Row name="Pricing" href={ddCase.pricing} note={ddCase.pricingNote} />
        </figure>
      </section>

      <section className="work col" aria-labelledby="more-title">
        <h2 id="more-title" className="section-title">More</h2>
        <figure className="work-fig">
          <div className="frame">
            <Console console={consoles.menu} />
          </div>
          <Row name="menu-api" href="/portfolio/menu-api" note="Finnish school lunches as one JSON shape" />
        </figure>
        <ul className="spec-list">
          {more.map((p) => (
            <SpecRow key={p.slug} slug={p.slug} name={p.name} href={`/portfolio/${p.slug}`} stack={p.tags} />
          ))}
        </ul>
        <p className="work-also"><A href="/portfolio" className="t-link">See all work</A></p>
      </section>

    </div>
  );
}
