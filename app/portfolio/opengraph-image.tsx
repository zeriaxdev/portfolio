import { ogCard, ogCardFor, ogSize, ogType } from "@/lib/og";

export const alt = "zeriax: Work, product design and side projects";
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return ogCard(ogCardFor("/portfolio")!);
}
