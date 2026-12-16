import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { Compare, Motion } from "@/components/work/client";
import { Console, Row } from "@/components/work/parts";
import PierreSprite from "@/components/PierreSprite";
import Rows from "@/components/Rows";
import { repoStats } from "@/lib/github";
import { projects, getProject } from "@/lib/projects";
import { consoles, ddCase, hidden, pricingMotion, projectConsole } from "@/lib/work";

export function generateStaticParams() {
  return projects.filter((p) => p.overview && !hidden.has(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return { title: project.name, description: project.description };
}

const month = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.overview || hidden.has(project.slug)) notFound();

  const key = projectConsole[project.slug];
  const gh = await repoStats(project.href);
  const facts = gh
    ? [
        { name: "Source", note: `github.com/${gh.repo}`, href: project.href },
        ...(gh.stars > 0 ? [{ name: "Stars", note: String(gh.stars) }] : []),
        ...(gh.release ? [{ name: "Release", note: gh.release }] : []),
        ...(gh.language ? [{ name: "Language", note: gh.language }] : []),
        { name: "Updated", note: month(gh.pushed) },
      ]
    : project.href
      ? [{ name: "Site", note: new URL(project.href).hostname.replace(/^www\./, ""), href: project.href }]
      : [];
  const isDD = project.slug === "dollardeploy";

  return (
    <>
      <PierreSprite />
      <Link href="/portfolio" className="back"><span aria-hidden>←</span> Work</Link>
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

      <p className="project-text">{project.overview}</p>

      {project.highlights && project.highlights.length > 0 && (
        <ul className="project-list">
          {project.highlights.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}

      {facts.length > 0 && (
        <div className="project-foot">
          <Rows variant="contact" items={facts} />
        </div>
      )}
    </>
  );
}
