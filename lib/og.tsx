import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import { join } from "path";
import { projects } from "@/lib/projects";
import { hidden } from "@/lib/work";

/* Link-preview cards. One family: the wordmark up top, the page's title and
   one grey line at the bottom, on white. ogCard(card, t) draws the card at
   time t of the og:video loop; t = 0 is the settled card, and the static
   og:image is exactly that frame, so the still and the video always agree.

   The motion is the site's own: the dot of the i in "zeriax" lifts off, marks
   the title like a hovered row (0.75em left of it, at x-height middle, with
   the same 0.45s CSS ease as components/RowDot.tsx), then the grey line, then
   flies home. scripts/og-video.mjs renders the frames and encodes the MP4. */

export const ogSize = { width: 1200, height: 630 };
export const ogType = "image/png";
export const OG_FPS = 30;
export const OG_SECONDS = 5;

export type OgCard = { key: string; path: string; title: string; lede: string };

/** Every page that gets a card (and an og:video). Keys name the video files. */
export function ogCards(): OgCard[] {
  return [
    { key: "home", path: "/", title: "Egor Gaynutdinov", lede: "Product designer at DollarDeploy in Helsinki" },
    { key: "work", path: "/portfolio", title: "Work", lede: "Product design and side projects" },
    { key: "cv", path: "/cv", title: "CV", lede: "Egor Gaynutdinov, product designer" },
    { key: "contact", path: "/socials", title: "Contact", lede: "Email is best" },
    ...projects
      .filter((p) => p.overview && !hidden.has(p.slug))
      .map((p) => ({ key: p.slug, path: `/portfolio/${p.slug}`, title: p.name, lede: p.note ?? p.description })),
  ];
}
export const ogCardFor = (path: string) => ogCards().find((c) => c.path === path);

const INK = "#111111";
const MUTED = "#767676";
const PAD = 80;

// Wordmark and rows. Line boxes are placed absolutely so the dot can find them.
const WM = 112; // wordmark size
const WM_TOP = 64;
const ROW = 48;
const LH = 1.15;
const ROW1_TOP = 630 - PAD - 2 * ROW * LH; // title line box; the grey line sits under it
const ROW2_TOP = ROW1_TOP + ROW * LH;

// Inter Regular, measured with Satori itself (render "i" and dotless "ı", diff
// the ink), in em: the dot's box from the i's origin and the line-box top at
// line-height 1; "zer" advances 1.512em; x-height middle at line-height 1.15.
const DOT = { left: 1.512 + 0.06, top: 0.113, w: 0.123, h: 0.116 };
const X_MID = 0.666;

type Box = { x: number; y: number; w: number; h: number };
const HOME: Box = { x: PAD + DOT.left * WM, y: WM_TOP + DOT.top * WM, w: DOT.w * WM, h: DOT.h * WM };
const D = HOME.w; // the dot keeps its size on its trip
const spot = (top: number): Box => ({ x: PAD - 0.75 * ROW - D / 2, y: top + X_MID * ROW - D / 2, w: D, h: D });
const TITLE = spot(ROW1_TOP);
const LEDE = spot(ROW2_TOP);

// CSS `ease`, cubic-bezier(.25, .1, .25, 1), solved for x by bisection.
function ease(p: number) {
  const bz = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (bz(0.25, 0.25, mid) < p) lo = mid; else hi = mid;
  }
  return bz(0.1, 1, (lo + hi) / 2);
}

// Flights: [start s, from, to]. 0.45s each, rests between. Home at both ends,
// so the last frame flows into the first.
const FLY = 0.45;
const FLIGHTS: [number, Box, Box][] = [
  [0.5, HOME, TITLE],
  [2.25, TITLE, LEDE],
  [3.8, LEDE, HOME],
];
export function dotAt(t: number): Box {
  let at = HOME;
  for (const [start, from, to] of FLIGHTS) {
    if (t < start) return at;
    if (t < start + FLY) {
      const k = ease((t - start) / FLY);
      const mix = (a: number, b: number) => a + (b - a) * k;
      return { x: mix(from.x, to.x), y: mix(from.y, to.y), w: mix(from.w, to.w), h: mix(from.h, to.h) };
    }
    at = to;
  }
  return at;
}

export async function ogCard({ title, lede, t = 0 }: { title: string; lede?: string; t?: number }) {
  // Satori reads ttf/otf/woff, not woff2: Inter (OFL 1.1, licence embedded) lives in lib/fonts.
  // Copied into its own ArrayBuffer, since a Node Buffer can sit at an offset in a shared pool.
  const file = await readFile(join(process.cwd(), "lib", "fonts", "Inter-Regular.ttf"));
  const font = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  const dot = dotAt(t);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", fontFamily: "Inter" }}>
        {/* Dotless ı plus a drawn dot: same advance as "i", so the wordmark doesn't move. */}
        <div style={{ position: "absolute", left: PAD, top: WM_TOP, display: "flex", fontSize: WM, lineHeight: 1, color: INK }}>zerıax</div>
        <div
          style={{
            position: "absolute",
            left: PAD,
            top: ROW1_TOP,
            width: 1200 - 2 * PAD,
            display: "flex",
            flexDirection: "column",
            fontSize: ROW,
            lineHeight: LH,
            letterSpacing: "-0.01em",
          }}
        >
          <span style={{ color: INK }}>{title}</span>
          {lede && <span style={{ color: MUTED }}>{lede}</span>}
        </div>
        <div style={{ position: "absolute", left: dot.x, top: dot.y, width: dot.w, height: dot.h, borderRadius: 9999, background: INK }} />
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Inter", data: font, weight: 400, style: "normal" }] },
  );
}
