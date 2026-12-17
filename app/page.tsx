import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/meta";
import Background from "@/components/Background";
import Clock from "@/components/Clock";
import { ContactMark, DollarDeployMark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { contact, listed, projectHref } from "@/lib/work";

export const metadata: Metadata = pageMeta({
  title: "Egor Gaynutdinov",
  description: "Egor Gaynutdinov (zeriax): product designer at DollarDeploy in Helsinki, and side projects.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <header className="page-head">
        <h1>
          Egor Gaynutdinov, product designer at{" "}
          <a className="t-org" href="https://dollardeploy.com" target="_blank" rel="noopener noreferrer">
            <DollarDeployMark />DollarDeploy
          </a>{" "}
          in <Clock />.
        </h1>
        <p className="page-lede">
          I also study electricity and automation alongside upper secondary school, and I’ve been writing code since 2021.
        </p>
      </header>

      <Background />

      <section className="section" aria-labelledby="work">
        <h2 id="work" className="section-label">Selected work</h2>
        <Rows
          items={listed
            .filter((p) => p.featured)
            .map((p) => ({
              name: p.name,
              note: p.note,
              meta: p.kind,
              href: projectHref(p),
            }))}
        />
        <p className="section-more"><Link className="more-link" href="/portfolio">All work <span aria-hidden>→</span></Link></p>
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
