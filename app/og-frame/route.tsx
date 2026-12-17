import { OG_FPS, OG_SECONDS, ogCard, ogCards } from "@/lib/og";

// Dev-only frame server for scripts/og-video.mjs. Production answers 404.
//   /og-frame                  -> { fps, seconds, cards }
//   /og-frame?key=home&frame=12 -> that frame as PNG
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const key = url.searchParams.get("key");
  if (!key) return Response.json({ fps: OG_FPS, seconds: OG_SECONDS, cards: ogCards() });
  const card = ogCards().find((c) => c.key === key);
  if (!card) return new Response("No such card", { status: 404 });
  return ogCard({ ...card, t: Number(url.searchParams.get("frame") ?? 0) / OG_FPS });
}
