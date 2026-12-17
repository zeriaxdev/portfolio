#!/usr/bin/env node
/* og:video generator: npm run og:video [key ...]
   Needs `npm run dev` running (BASE, default http://localhost:3000); frames come
   from the dev-only /og-frame route, drawn by the same lib/og.tsx that draws
   the static og:image, so frame 0 and the still are one picture.

   For each card: render every frame, check them, encode H.264 (yuv420p, silent,
   faststart, 1200x630), name the file by its content (public/og/<key>-<sha8>.mp4),
   drop that card's older files, and record it in lib/og-videos.json, which
   lib/meta.ts turns into og:video tags. */
import { mkdir, readdir, rm, writeFile, readFile, stat } from "fs/promises";
import { createHash } from "crypto";
import { execFileSync } from "child_process";
import { tmpdir } from "os";
import { join } from "path";
import sharp from "sharp";

const BASE = process.env.BASE ?? "http://localhost:3000";
const MAX_BYTES = 1024 * 1024;
const OUT = "public/og";
const MANIFEST = "lib/og-videos.json";

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
};
const pixels = async (png) => (await sharp(png).removeAlpha().raw().toBuffer());
const meanDiff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };

const { fps, seconds, cards } = JSON.parse((await get(`${BASE}/og-frame`)).toString());
const only = process.argv.slice(2);
const todo = only.length ? cards.filter((c) => only.includes(c.key)) : cards;
const frames = Math.round(fps * seconds);
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
await mkdir(OUT, { recursive: true });

for (const card of todo) {
  const dir = join(tmpdir(), "zeriax-og", card.key);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  // Frames, 8 at a time.
  const pngs = new Array(frames);
  for (let i = 0; i < frames; i += 8) {
    await Promise.all(
      Array.from({ length: Math.min(8, frames - i) }, async (_, j) => {
        const n = i + j;
        pngs[n] = await get(`${BASE}/og-frame?key=${card.key}&frame=${n}`);
        await writeFile(join(dir, `f${String(n).padStart(4, "0")}.png`), pngs[n]);
      }),
    );
  }

  // Checks. Frame 0 is the static og:image; the loop closes on it; it moves.
  const still = await pixels(await get(`${BASE}${card.path === "/" ? "" : card.path}/opengraph-image`));
  const first = await pixels(pngs[0]);
  const frame0 = meanDiff(first, still);
  const seam = meanDiff(await pixels(pngs[frames - 1]), first);
  let moved = 0;
  for (let n = 0; n < frames; n += 5) moved = Math.max(moved, meanDiff(await pixels(pngs[n]), first));
  if (frame0 > 0.5) throw new Error(`${card.key}: frame 0 differs from the og:image (mean ${frame0.toFixed(2)})`);
  if (seam > 0.5) throw new Error(`${card.key}: visible jump at the loop point (mean ${seam.toFixed(2)})`);
  if (moved < 0.05) throw new Error(`${card.key}: nothing moves`);

  // Encode, raising CRF until it fits.
  const tmp = join(dir, "out.mp4");
  let crf;
  for (crf of [18, 21, 24, 27, 30]) {
    execFileSync("ffmpeg", [
      "-v", "error", "-y", "-framerate", String(fps), "-i", join(dir, "f%04d.png"),
      "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", String(crf),
      "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", tmp,
    ]);
    if ((await stat(tmp)).size <= MAX_BYTES) break;
  }
  const mp4 = await readFile(tmp);
  if (mp4.length > MAX_BYTES) throw new Error(`${card.key}: ${mp4.length} bytes even at CRF ${crf}`);

  // Verify what we wrote, not what we asked for.
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", tmp]).toString());
  const v = probe.streams.find((s) => s.codec_type === "video");
  const audio = probe.streams.some((s) => s.codec_type === "audio");
  const faststart = mp4.indexOf("moov") < mp4.indexOf("mdat");
  if (v.codec_name !== "h264" || v.pix_fmt !== "yuv420p" || v.width !== 1200 || v.height !== 630 || audio || !faststart)
    throw new Error(`${card.key}: unexpected encode ${JSON.stringify({ codec: v.codec_name, pix: v.pix_fmt, w: v.width, h: v.height, audio, faststart })}`);

  const sha = createHash("sha256").update(mp4).digest("hex");
  const name = `${card.key}-${sha.slice(0, 8)}.mp4`;
  // Frame 0 as the still, versioned the same way, so a cached preview can't pair an old still with a new video.
  const still0 = `${card.key}-${createHash("sha256").update(pngs[0]).digest("hex").slice(0, 8)}.png`;
  for (const f of await readdir(OUT)) if (f.startsWith(`${card.key}-`) && /\.(mp4|png)$/.test(f) && f !== name && f !== still0) await rm(join(OUT, f));
  await writeFile(join(OUT, name), mp4);
  await writeFile(join(OUT, still0), pngs[0]);
  manifest[card.path] = { url: `/og/${name}`, image: `/og/${still0}`, width: 1200, height: 630, seconds: Number(probe.format.duration), bytes: mp4.length, sha256: sha };
  console.log(`${card.key.padEnd(22)} ${name}  ${(mp4.length / 1024).toFixed(0)} KB  crf ${crf}  frame0 ${frame0.toFixed(2)}  seam ${seam.toFixed(2)}  motion ${moved.toFixed(2)}`);
  await rm(dir, { recursive: true, force: true });
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
