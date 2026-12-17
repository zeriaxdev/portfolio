import { ogCard, ogCardFor, ogSize, ogType } from "@/lib/og";

export const alt = "zeriax: Egor Gaynutdinov, product designer at DollarDeploy in Helsinki";
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return ogCard(ogCardFor("/")!);
}
