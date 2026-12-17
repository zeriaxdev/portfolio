import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import PageHead from "@/components/PageHead";
import Background from "@/components/Background";
import Rows from "@/components/Rows";
import { groups } from "@/lib/projects";
import { listed, projectHref } from "@/lib/work";

export const metadata: Metadata = pageMeta({
  title: "Work",
  description: "Product design at DollarDeploy, and smaller side projects by Egor Gaynutdinov.",
  path: "/portfolio",
  image: "/portfolio/opengraph-image",
});


export default function Portfolio() {
  return (
    <>
      <PageHead title="Work" lede="Product design at DollarDeploy, and smaller side projects." />

      <Background />

      {groups.map((g) => (
        <section key={g.id} className="section" aria-labelledby={g.id}>
          <h2 id={g.id} className="section-label">{g.label}</h2>
          <Rows
            items={listed
              .filter((p) => p.group === g.id)
              .map((p) => ({ name: p.name, note: p.note, meta: p.kind, href: projectHref(p) }))}
          />
        </section>
      ))}
    </>
  );
}
