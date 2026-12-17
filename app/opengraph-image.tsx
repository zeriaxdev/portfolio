import { ogCard, ogSize, ogType } from "@/lib/og";

export const alt = "Egor Gaynutdinov, product designer at DollarDeploy in Helsinki.";
export const size = ogSize;
export const contentType = ogType;

export default function Image() {
  return ogCard({
    title: "Egor Gaynutdinov, product designer at DollarDeploy in Helsinki.",
    lede: "Design, tools and side projects.",
  });
}
