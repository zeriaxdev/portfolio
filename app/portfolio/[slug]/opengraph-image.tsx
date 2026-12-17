import { ogCard, ogCardFor, ogSize, ogType } from "@/lib/og";

export const alt = "A project by Egor Gaynutdinov";
export const size = ogSize;
export const contentType = ogType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const card = ogCardFor(`/portfolio/${(await params).slug}`);
  return ogCard(card ?? { title: "Work", lede: "Product design and side projects" });
}
