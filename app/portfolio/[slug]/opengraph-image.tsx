import { getProject } from "@/lib/projects";
import { ogCard, ogSize, ogType } from "@/lib/og";

export const alt = "A project by Egor Gaynutdinov";
export const size = ogSize;
export const contentType = ogType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) return ogCard({ title: "Work", lede: "Projects by Egor Gaynutdinov.", section: "Work" });
  return ogCard({ title: project.name, lede: project.description, section: project.kind ? `Work · ${project.kind}` : "Work" });
}
