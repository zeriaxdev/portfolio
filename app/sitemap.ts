import type { MetadataRoute } from "next";
import { listed } from "@/lib/work";

// Writing is dev-only, so it's left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://zeriax.com";
  return [
    { url: base },
    { url: `${base}/portfolio` },
    { url: `${base}/portfolio/dollardeploy` },
    ...listed.filter((p) => p.overview).map((p) => ({ url: `${base}/portfolio/${p.slug}` })),
    { url: `${base}/socials` },
    { url: `${base}/cv` },
  ];
}
