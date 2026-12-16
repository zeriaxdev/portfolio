import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { Compare, Motion } from "@/components/work/client";
import { A, Console, Row } from "@/components/work/parts";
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

function sourceLabel(href: string) {
  const host = new URL(href).hostname.replace(/^www\./, "");
  return host === "github.com" ? "Source on GitHub" : `Visit ${host}`;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.overview || hidden.has(project.slug)) notFound();

  const key = projectConsole[project.slug];
  const isDD = project.slug === "dollardeploy";

  return (
    <>
      <Link href="/portfolio" className="back"><span aria-hidden>←</span> Work</Link>
      <PageHead title={project.name} lede={project.note} />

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

      {project.href && (
        <p className="project-foot"><A href={project.href} className="t-link">{sourceLabel(project.href)}</A></p>
      )}
    </>
  );
}
