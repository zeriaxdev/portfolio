import type { CSSProperties, ReactNode } from "react";
import { IconAt, IconBrandGithub, IconBrandTwitterX, IconCode, IconCommit, IconExtensions, IconGlobe, IconKey, IconStar, IconTag } from "@pierre/icons";
import { siBluesky } from "simple-icons";

/** An inline logo that sits in running text like a capital letter.
 *  `h` is the box height in em; `va` lowers or raises the box so its optical
 *  centre lands on the cap-height centre (Suisse caps ≈ 0.75em, so 0.375em up). */
export function Mark({ children, label, h = 0.75, va }: { children: ReactNode; label: string; h?: number; va?: number }) {
  const style = { "--h": `${h}em`, "--va": `${va ?? 0.375 - h / 2}em` } as CSSProperties;
  return <span className="mark" role="img" aria-label={label} style={style}>{children}</span>;
}

/* DollarDeploy, set like a capital letter. The mark is an arrow pointing down,
   so it behaves like a "V": tight viewBox, ink exactly cap height, the tip
   sitting on the baseline with a hair of overshoot, as pointed letters do.
   (Centring it in the line instead left it floating 2.4px above the baseline
   and 3px short of the caps; measured on Suisse at 20px.) */
const DD_VIEWBOX = "-0.714 15.48 112.297 109.054";
const DD_CAP = 0.725; // Suisse Int'l cap height / em; Inter is 0.727
const DD_OVERSHOOT = -0.012; // em below the baseline for the tip

export function DollarDeployMark() {
  return (
    <Mark label="DollarDeploy" h={DD_CAP} va={DD_OVERSHOOT}>
      <svg viewBox={DD_VIEWBOX} aria-hidden>
        <path d="M21.646 15.4802H111.583V102.82L89.2233 81.1056V37.1945H44.0062L21.646 15.4802Z" fill="currentColor" />
        <path d="M44.0064 37.1943L89.2235 81.1055V124.534L-0.713867 37.1943H44.0064Z" fill="currentColor" />
      </svg>
    </Mark>
  );
}

/** A Simple Icons brand logo, drawn in the text colour. */
export function BrandMark({ icon, label }: { icon: { path: string }; label: string }) {
  return (
    <Mark label={label}>
      <svg viewBox="0 0 24 24" aria-hidden><path d={icon.path} fill="currentColor" /></svg>
    </Mark>
  );
}

/** LinkedIn left Simple Icons, so its glyph lives here. */
export const linkedin = {
  path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

/** A character from the text font itself, in the same slot as a logo. */
export function GlyphMark({ char, label }: { char: string; label: string }) {
  return <span className="mark-glyph" role="img" aria-label={label}>{char}</span>;
}

/** A full-colour app icon (its own background), swapped per theme. */
export function AppMark({ light, dark, label }: { light: string; dark: string; label: string }) {
  return (
    <Mark label={label} h={0.85}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light} alt="" className="only-light" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={dark} alt="" className="only-dark" />
    </Mark>
  );
}

/** The mark for each contact row: Pierre icons where Pierre has one, Simple Icons
 *  for the brands it doesn't (LinkedIn, Bluesky). */
export function ContactMark({ icon, label }: { icon: string; label: string }) {
  const pierre: Record<string, React.ComponentType<{ size?: string | number }>> = {
    email: IconAt, github: IconBrandGithub, x: IconBrandTwitterX, pgp: IconKey,
    star: IconStar, tag: IconTag, site: IconGlobe, extension: IconExtensions, code: IconCode, commit: IconCommit,
  };
  const P = pierre[icon];
  if (P) return <Mark label={label}><P size="1em" /></Mark>;
  const brands: Record<string, { path: string }> = { bluesky: siBluesky, linkedin };
  return brands[icon] ? <BrandMark icon={brands[icon]} label={label} /> : <GlyphMark char="@" label={label} />;
}




/* Startup100: their isometric logo. Front faces in the text colour, the 3D
   sides lighter, so the letters read instead of merging into one blob. */
const S100_SIDES = "M41.48 65.22V34.63L35.92 28.63L20.74 24.74L18.04 26.22L16.64 25.76L15.17 27.85V62.39L20.61 68.39L35.98 72.31L41.48 69.22L42.95 67.13L42.65 65.63L41.48 65.22ZM23.75 61.14V33.56L32.91 35.91V63.47L23.75 61.14Z M73.39 74.85L73.09 73.35L71.92 72.97V42.43L66.37 36.43L51.18 32.54L48.55 34.04L47.11 33.57L45.64 35.66V70.22L51.08 76.22L66.38 80.14L71.94 77L73.39 74.85ZM54.19 68.92V41.36L63.34 43.71V71.27L54.19 68.92Z M11.05 61.9599V61.9699L11.03 22.2499L5.30001 20.7799L2.75001 21.0199L3.80001 19.9099L1.49001 19.1599L0.0300098 21.2499L0.0400098 21.2899H0.0100098L0.0200098 29.3499L2.47001 29.9799L2.48001 63.7399L11.05 65.9399V65.9299L12.52 63.8399L12.21 62.3399L11.05 61.9599Z M72.75 26.22L72.45 24.72L71.29 24.35V21.44L69.36 19.34L64.3 18.04L66.06 16.18L63.75 15.43L62.28 17.52V28.52L61.98 27.22L60.82 26.84V17.22L59.88 16.98L61.62 15.12L59.32 14.38L57.86 16.46V28.82L54.51 27.97V15.55L53.51 15.31L55.21 13.5L52.98 12.76L51.55 14.76L51.31 13.59L50.15 13.21L49.43 14.21L43.21 12.62L44.96 10.76L42.66 10.01L41.19 12.1V14.91L44.19 15.67V28.12L47.19 28.88L48.66 26.79L48.35 25.29L47.19 24.92V16.47L50.19 17.23V17.22L51.6 15.22V28.42L53.51 30.51L58.96 31.9L60.96 30.8L62.4 28.74V32.74L65.4 33.51L66.87 31.42L66.56 29.92L65.4 29.54V28.34L69.49 29.34L71.4 28.23L72.75 26.22ZM65.27 25.54V21.12L68.27 21.9V26.34L65.27 25.54Z M37.98 22.44L37.1 20.08L39.1 18.81L40.57 16.71L40.26 15.21L39.1 14.84V13.22L37.19 11.13L32.03 9.81004L33.79 7.94004L31.55 7.22004L30.09 9.32004V21.93L29.81 20.58L28.65 20.2L28.02 21.08L25.41 8.08004L23.29 7.53004L24.98 5.79004L22.68 5.04004L21.28 7.04004V7.13004L17.98 21.42L20.98 22.2L22.44 20.11L22.24 19.11L24.8 19.76L25.52 23.34L28.52 24.12L29.96 22.12V24.55L32.96 25.31L34.43 23.22L34.13 21.72L32.96 21.34V19.09L33.85 19.32L36.39 26.18L39.6 27L41.07 24.91L39.07 22.65L37.98 22.44ZM22.31 16.33L23.31 12.03L24.31 16.83L22.31 16.33ZM33.08 16.22V12.82L36.18 13.62V17.02L33.08 16.22Z M17.88 18.9L17.57 17.4L16.41 17.03V8.59996L19.41 9.35996L20.88 7.26997L20.58 5.75996L19.41 5.38996L18.72 6.38996L12.59 4.80996L14.17 3.12997L11.87 2.37997L10.53 4.28996H10.47V4.39996L10.4 4.49996L10.47 4.65997V5.65997L10.16 4.21996L8.97998 3.88996L8.33998 4.77996L7.07998 3.39996L3.23998 2.39996L3.75998 1.83997L1.45998 1.08997L-0.0200195 3.21996V9.02996L1.54998 10.74H1.43998L-0.0200195 12.77V15.22L1.90998 17.31L7.05998 18.63L8.96998 17.53L10.44 15.44L10.14 13.94L8.96998 13.56V11.69L7.05998 9.59996L2.95998 8.59996V5.19997L5.95998 5.97997V7.11996L8.95998 7.87997L10.41 5.81996V7.08997L13.41 7.84996V20.22L16.41 20.98L17.88 18.9ZM5.97998 15.54L2.97998 14.77V13.54L1.97998 13.29L3.61998 11.54L5.96998 12.15L5.97998 15.54Z";
const S100_FACES = "M8.57999 1.32L3.41999 0L1.48999 1.1V6.93L3.41999 9.02L7.49999 10.06V13.46L4.47999 12.69V11.46L1.49999 10.69V13.14L3.41999 15.22L8.57999 16.55L10.48 15.44V9.61L8.57999 7.52L4.47999 6.47V3.08L7.49999 3.85V5L10.48 5.76V3.4L8.57999 1.32Z M20.85 4.46993L11.92 2.17993V4.98993L14.89 5.74993V18.1599L17.89 18.9299V6.51993L20.85 7.27993V4.46993Z M23.83 14.22L24.83 9.91003L25.83 14.71L23.9 14.22H23.83ZM26.96 5.98003L22.76 4.90002L19.53 19.3L22.53 20.08L23.25 16.88L26.38 17.68L27.1 21.25L30.15 22.03L26.91 6.03002 M34.56 14.22V10.77L37.66 11.57V14.97L34.55 14.18L34.56 14.22ZM38.73 9.04997L31.57 7.21997V22.44L34.57 23.21V17.01L35.45 17.23L38 24.09L41.2 24.91L38.61 18.01L40.61 16.74V11.14L38.7 9.05997 M51.57 12.34L42.64 10.05V12.86L45.6 13.62L45.61 26.04L48.61 26.8L48.6 14.39L51.57 15.15V12.34Z M62.33 15.09L59.34 14.33V26.74L56 25.89L55.99 13.47L53.01 12.71V26.34L54.93 28.42L60.38 29.82L62.33 28.72V15.09Z M66.75 23.4699V19.0299L69.75 19.8099V24.2199L66.75 23.4399V23.4699ZM70.84 17.2399L63.77 15.4299V30.6499L66.77 31.4199V26.2499L70.85 27.2499L72.78 26.2199V19.3899L70.84 17.2799 M12.52 20.1599L6.79 18.6899L1.5 19.1999V27.2699L3.95 27.8999L3.97 61.6599L12.53 63.8499L12.52 20.1599Z M55.67 66.84V39.28L64.83 41.62V69.22L55.67 66.88V66.84ZM67.83 34.37L52.64 30.48L47.09 33.65V68.19L52.53 74.14L67.84 78.06L73.39 74.92V40.35L67.83 34.35 M25.24 59.04V31.48L34.4 33.83V61.38L25.25 59.04H25.24ZM37.41 26.53L22.22 22.64L16.66 25.81V60.35L22.1 66.35L37.4 70.27L42.96 67.14V32.6L37.41 26.6";
export function Startup100Mark() {
  return (
    <Mark label="Startup100">
      <svg viewBox="0 0 74 81" fill="currentColor" aria-hidden>
        <path d={S100_SIDES} opacity={0.38} />
        <path d={S100_FACES} />
      </svg>
    </Mark>
  );
}

/* Omnia: their box logo (open square over a wordmark band) where there's room,
   their O at text size, where the wordmark would be a grey smudge. */
const OMNIA_O = "M27.2489 59.0954C27.2489 76.7347 42.2957 91.9179 59.8877 91.9179C78.0037 91.9179 92.6762 76.958 92.6762 58.6488C92.6762 40.042 78.0786 25.1565 59.6631 25.1565C41.4722 25.1565 27.2489 40.1164 27.2489 59.0954ZM120 58.5744C120 90.7271 92.9008 117 59.5883 117C26.7998 117 0 90.3549 0 57.6068C0 26.645 27.6232 0 59.9626 0C92.9008 0 120 26.4962 120 58.5744Z";
const OMNIA_WORD = "M16.6579 20.1969C16.6579 22.2831 18.4281 24.0789 20.4976 24.0789C22.629 24.0789 24.355 22.3096 24.355 20.144C24.355 17.9433 22.6377 16.1827 20.4712 16.1827C18.3312 16.1827 16.6579 17.9521 16.6579 20.1969ZM27.5696 20.1352C27.5696 23.938 24.3814 27.0456 20.4625 27.0456C16.6051 27.0456 13.4522 23.894 13.4522 20.0208C13.4522 16.3587 16.7019 13.2073 20.5065 13.2073C24.3814 13.2073 27.5696 16.3412 27.5696 20.1352Z M34.7558 13.5593H37.6708L41.4137 20.0207L45.139 13.5593H48.0541V26.6934H44.8396V20.0823L42.5146 24.1493H40.2865L37.9703 20.0823V26.6934H34.7558V13.5593Z M56.3866 13.5593H59.0462L64.7178 20.945V13.5593H67.9235V26.6934H65.2639L59.5922 19.3077V26.6934H56.3866V13.5593Z M79.4681 13.5593H76.2537V26.6934H79.4681V13.5593Z M92.7142 17.0101L91.3579 21.0066H94.0792L92.7142 17.0101ZM90.3275 23.9732L89.4028 26.6934H86.0122L90.9176 13.5593H94.5019L99.4077 26.6934H95.9991L95.0744 23.9732H90.3275Z";
export function OmniaMark() {
  return (
    <Mark label="Omnia">
      <svg className="mark-small" viewBox="0 0 120 117" fill="currentColor" aria-hidden><path d={OMNIA_O} /></svg>
      <svg className="mark-large" viewBox="0 0 114 126" fill="none" aria-hidden>
        <rect x="1.5" y="1.5" width="111" height="123" stroke="currentColor" strokeWidth="3" />
        <path d="M1.5 85H112.5" stroke="currentColor" strokeWidth="3" />
        <path d={OMNIA_WORD} transform="translate(0 85)" fill="currentColor" />
      </svg>
    </Mark>
  );
}
