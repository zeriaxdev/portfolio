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

/* Readable versions of a brand colour for each theme. The colour is mixed
   toward black (light theme) or white (dark theme) only as far as needed to
   reach 4.5:1 against that theme's page, so yellow darkens on white and
   near-black logos (GitHub, X) lighten on dark. Backgrounds: styles/tokens.css. */
const LIGHT_BG = [255, 255, 255];
const DARK_BG = [15, 15, 16];
const lin = (c: number) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const contrast = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (rgb: number[]) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");

function readable(base: number[], bg: number[], toward: number[]) {
  for (let t = 0; t <= 1; t += 0.02) {
    const c = base.map((v, i) => v + (toward[i] - v) * t);
    if (contrast(c, bg) >= 4.5) return hex(c);
  }
  return hex(toward);
}

export function brandTones(h: string) {
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  // Grey brands (GitHub, X, Vercel): no colour to show, so hover is just full ink.
  if (Math.max(...rgb) - Math.min(...rgb) < 24) return { light: "var(--fg)", dark: "var(--fg)" };
  return { light: readable(rgb, LIGHT_BG, [0, 0, 0]), dark: readable(rgb, DARK_BG, [255, 255, 255]) };
}
