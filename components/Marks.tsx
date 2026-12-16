import type { CSSProperties, ReactNode } from "react";
import { IconAt, IconBrandGithub, IconBrandTwitterX, IconKey } from "@pierre/icons";
import { siBluesky } from "simple-icons";

/** An inline logo that sits in running text like a capital letter.
 *  `h` is the box height in em; `va` lowers or raises the box so its optical
 *  centre lands on the cap-height centre (Suisse caps ≈ 0.75em, so 0.375em up). */
export function Mark({ children, label, h = 0.75, va }: { children: ReactNode; label: string; h?: number; va?: number }) {
  const style = { "--h": `${h}em`, "--va": `${va ?? 0.375 - h / 2}em` } as CSSProperties;
  return <span className="mark" role="img" aria-label={label} style={style}>{children}</span>;
}

/* DollarDeploy. Its ink centroid sits 12% above and right of the box centre
   (the heavy top-right arm), so a box-centred logo looks high. The viewBox is
   re-centred vertically half-way to the centroid, the usual optical compromise;
   horizontally it stays flush left so it lines up with the names below it.
   Numbers: box centre y 70.0, ink centroid y 56.7 → centre on 63.3. */
const DD_VIEWBOX = { box: "-0.714 15.48 112.297 109.054", optical: "-0.714 2.15 112.297 122.38", centroid: "-0.714 -11.19 112.297 135.72" };
const DD_INK = 0.7; // ink height in em: a touch under cap height, the mark is denser than letters

export function DollarDeployMark({ centring = "optical" }: { centring?: keyof typeof DD_VIEWBOX }) {
  const vb = DD_VIEWBOX[centring];
  const h = (DD_INK * Number(vb.split(" ")[3])) / 109.054;
  return (
    <Mark label="DollarDeploy" h={h}>
      <svg viewBox={vb} aria-hidden>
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
  };
  const P = pierre[icon];
  if (P) return <Mark label={label}><P size="1em" /></Mark>;
  const brands: Record<string, { path: string }> = { bluesky: siBluesky, linkedin };
  return brands[icon] ? <BrandMark icon={brands[icon]} label={label} /> : <GlyphMark char="@" label={label} />;
}

/** A logo file drawn in the text colour (CSS mask), for marks we only have as SVG files. */
export function FileMark({ src, label, ratio = 1 }: { src: string; label: string; ratio?: number }) {
  return (
    <Mark label={label}>
      <span className="mark-mask" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, aspectRatio: String(ratio) } as CSSProperties} />
    </Mark>
  );
}

export function Startup100Mark() {
  return <FileMark src="/marks/startup100.svg" label="Startup100" ratio={74 / 81} />;
}

export function OmniaMark() {
  return <FileMark src="/marks/omnia.svg" label="Omnia" ratio={120 / 117} />;
}
