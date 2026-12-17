import type { Metadata } from "next";
import videos from "@/lib/og-videos.json";

const SITE = "https://zeriax.com";
type Video = { url: string; image: string; width: number; height: number };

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
  // og:video where scripts/og-video.mjs made one: plays in iMessage and some
  // Telegram and Discord clients; everything else shows the og:image, which is its first frame.
  const video = (videos as Record<string, Video>)[path];
  // The video's first frame as a versioned file; the opengraph-image route is the fallback.
  if (video) image = video.image;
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
      ...(video
        ? { videos: [{ url: `${SITE}${video.url}`, secureUrl: `${SITE}${video.url}`, type: "video/mp4", width: video.width, height: video.height }] }
        : {}),
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
  };
}
