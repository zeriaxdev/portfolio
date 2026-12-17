import { ogCard, ogCardFor, ogSize, ogType } from "@/lib/og";

export const alt = "zeriax: CV of Egor Gaynutdinov";
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return ogCard(ogCardFor("/cv")!);
}
