import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { Compare, Motion } from "@/components/work/client";
import { ContactMark } from "@/components/Marks";
import Marquee from "@/components/Marquee";
import Inline from "@/components/Inline";
import Notice, { Status } from "@/components/Notice";
import { Console, Languages, Row } from "@/components/work/parts";
import StepThrough from "@/components/work/StepThrough";
import Rows, { type RowItem } from "@/components/Rows";
import { repoStats } from "@/lib/github";
import { projects, getProject } from "@/lib/projects";
import { consoles, ddCase, hidden, pricingMotion, projectConsole } from "@/lib/work";

export function generateStaticParams() {
  return projects.filter((p) => p.overview && !hidden.has(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.overview || hidden.has(project.slug)) return { title: "Page not found" };
  return { ...pageMeta({ title: project.name, description: project.description, path: `/portfolio/${project.slug}`, image: `/portfolio/${project.slug}/opengraph-image` }) };
}

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const month = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.overview || hidden.has(project.slug)) notFound();

  const key = projectConsole[project.slug];
  const gh = await repoStats(project.href);
  const facts: RowItem[] = gh
    ? [
        { name: "Source", mark: <ContactMark icon="github" label="" />, note: gh.repo, href: project.href },
        { name: "Stars", mark: <ContactMark icon="star" label="" />, note: gh.stars > 0 ? String(gh.stars) : "None yet, be the first", href: `${project.href}/stargazers` },
        ...(gh.release ? [{ name: "Release", mark: <ContactMark icon="tag" label="" />, note: gh.release, href: `${project.href}/releases/latest` }] : []),
        gh.latest
          ? { name: "Latest", mark: <ContactMark icon="commit" label="" />, note: (
              <span className="commit">
                <Marquee className="commit-msg">{gh.latest.message}</Marquee>
                {gh.latest.additions != null && gh.latest.deletions != null && (
                  <span className="diffstat" aria-label={`${gh.latest.additions} lines added, ${gh.latest.deletions} removed`}>
                    <span className="diffstat-add">+{gh.latest.additions}</span>
                    <span className="diffstat-del">−{gh.latest.deletions}</span>
                  </span>
                )}
                <span className="muted commit-date">{day(gh.latest.date)}</span>
              </span>
            ), href: gh.latest.url }
          : { name: "Updated", mark: <ContactMark icon="commit" label="" />, note: month(gh.pushed), href: `${project.href}/commits` },
        ...(gh.languages.length ? [{ name: gh.languages.length > 1 ? "Languages" : "Language", mark: <ContactMark icon="code" label="" />, note: <Languages languages={gh.languages} /> }] : []),
      ]
    : project.href
      ? [{ name: "Site", note: new URL(project.href).hostname.replace(/^www\./, ""), href: project.href }]
      : [];
  for (const l of project.links ?? []) facts.push({ name: l.name, note: l.note, href: l.href, mark: l.icon ? <ContactMark icon={l.icon} label="" /> : undefined });
  const isDD = project.slug === "dollardeploy";

  return (
    <>
      <div className="post-bar"><Link href="/portfolio" className="post-btn"><span aria-hidden>←</span> Work</Link></div>
      <PageHead
        title={project.name}
        lede={project.note}
        logo={project.logo && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.logo.light} alt="" className="only-light" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.logo.dark} alt="" className="only-dark" />
          </>
        )}
      />

      {isDD && (
        <>
          <figure className="project-media">
            <Compare before={ddCase.before} after={ddCase.after} w={2000} h={1250} />
            <Row name="Landing" href={ddCase.landing} note={ddCase.landingNote} />
          </figure>
          <figure className="project-media">
            <Motion {...pricingMotion} />
            <Row name="Pricing" href={ddCase.pricing} note={ddCase.pricingNote} />
          </figure>
        </>
      )}

      {project.image && (
        <figure className="project-media">
          <Image className="project-shot" src={project.image.src} alt={project.image.alt} width={project.image.w} height={project.image.h} sizes="(max-width: 48rem) 100vw, 44rem" priority />
        </figure>
      )}

      {key && (
        <div className="project-media">
          <Console console={consoles[key]} />
        </div>
      )}

      <p className="project-text"><Inline text={project.overview} /></p>

      {project.walkthrough && (
        <section className="section project-section" aria-label={project.walkthrough.title}>
          <h2 className="section-label">{project.walkthrough.title}</h2>
          {project.walkthrough.intro && <p className="project-section-text">{project.walkthrough.intro}</p>}
          <StepThrough walkthrough={project.walkthrough} />
        </section>
      )}

      {project.highlights && project.highlights.length > 0 && (
        <ul className="project-list">
          {project.highlights.map((item) => <li key={item}><Inline text={item} /></li>)}
        </ul>
      )}

      {project.sections?.map((sec) => (
        <section key={sec.title} className="section project-section" aria-label={sec.title}>
          <h2 className="section-label">{sec.title}</h2>
          {sec.text && <p className="project-section-text"><Inline text={sec.text} /></p>}
          {sec.notice && <Notice type={sec.notice.type}><p><Inline text={sec.notice.text} /></p></Notice>}
          {sec.rows && <Rows items={sec.rows.map((r) => ({ ...r, meta: r.tone && r.meta ? <Status tone={r.tone}>{r.meta}</Status> : r.meta }))} />}
        </section>
      ))}

      {facts.length > 0 && (
        <div className="project-foot">
          <Rows variant="contact" items={facts} />
        </div>
      )}
    </>
  );
}
