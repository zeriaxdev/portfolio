import {
  siChromewebstore, siDiscord, siFigma, siFirefoxbrowser, siGamebanana, siGithub, siItchdotio, siModrinth,
  siNpm, siSteam, siWikipedia, siX, siYoutube, siBluesky, siVercel, siRust,
} from "simple-icons";
import { linkedin } from "@/components/Marks";

export type Brand = { title: string; path: string; hex: string };

/* Sites that get their logo on a link, by hostname. */
const HOSTS: [RegExp, Brand][] = [
  [/(^|\.)github\.com$/, siGithub],
  [/(^|\.)gamebanana\.com$/, siGamebanana],
  [/(^|\.)steampowered\.com$|(^|\.)steamcommunity\.com$/, siSteam],
  [/^chromewebstore\.google\.com$|^chrome\.google\.com$/, siChromewebstore],
  [/^addons\.mozilla\.org$/, siFirefoxbrowser],
  [/(^|\.)npmjs\.com$/, siNpm],
  [/(^|\.)discord\.(gg|com)$/, siDiscord],
  [/(^|\.)modrinth\.com$/, siModrinth],
  [/(^|\.)itch\.io$/, siItchdotio],
  [/(^|\.)figma\.com$/, siFigma],
  [/(^|\.)wikipedia\.org$/, siWikipedia],
  [/(^|\.)(x|twitter)\.com$/, siX],
  [/(^|\.)youtube\.com$|^youtu\.be$/, siYoutube],
  [/^bsky\.app$/, siBluesky],
  [/(^|\.)vercel\.com$/, siVercel],
  [/^crates\.io$/, siRust],
  [/(^|\.)linkedin\.com$/, { title: "LinkedIn", path: linkedin.path, hex: "0A66C2" }],
];

export function brandFor(href: string): Brand | undefined {
  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    return HOSTS.find(([re]) => re.test(host))?.[1];
  } catch {
    return undefined;
  }
}

/* Readable versions of a brand colour for each theme, in OKLCH: keep the
   brand's hue, cap its chroma, and set lightness per theme (0.53 on light,
   0.78 on dark: the status palette's levels, ≥5:1 and ≥9:1 measured).
   Grey brands (GitHub, X, Vercel) have no hue to show, so they stay ink. */
function oklch(h: string) {
  const lin = (c: number) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

export function brandTones(h: string) {
  const { L, C, H } = oklch(h);
  if (C < 0.04) return { light: "var(--fg)", dark: "var(--fg)" };
  const f = (n: number) => n.toFixed(3);
  return {
    light: `oklch(${f(Math.min(L, 0.53))} ${f(Math.min(C, 0.11))} ${f(H)})`,
    dark: `oklch(${f(Math.max(L, 0.78))} ${f(Math.min(C, 0.1))} ${f(H)})`,
  };
}
