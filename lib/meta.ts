import type { Metadata } from "next";

// Per-page metadata. Without this, every page shared the root's og:title "zeriax".
// OG images come from the nearest opengraph-image.tsx, named here so a page that
// sets openGraph doesn't drop the inherited one.
export function pageMeta({
  title,
  description,
  path,
  image = "/opengraph-image",
  type = "website",
  publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const ogTitle = `${title} · zeriax`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: ogTitle,
      description,
      url: path,
      siteName: "zeriax",
      locale: "en_GB",
      type,
      ...(publishedTime ? { publishedTime } : {}),
      images: [{ url: image, width: 1200, height: 630, alt: ogTitle }],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
  };
}
