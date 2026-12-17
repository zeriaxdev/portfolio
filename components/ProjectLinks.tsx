import BrandLink from "@/components/BrandLink";
import { brandFor } from "@/lib/brand";

export type ProjectAction = { label: string; href: string };

/** Links under a project's intro: Download for the latest GitHub release, then any store or mod-site links. */
export default function ProjectLinks({ actions = [], release, repo }: { actions?: ProjectAction[]; release?: string | null; repo?: string }) {
  const all = [...(release && repo ? [{ label: `Download ${release}`, href: `${repo}/releases/latest` }] : []), ...actions];
  if (!all.length) return null;
  return (
    <p className="project-links">
      {all.map((a) => <BrandLink key={a.href} href={a.href} brand={brandFor(a.href)}>{a.label}</BrandLink>)}
    </p>
  );
}
