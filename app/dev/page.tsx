"use client";

import { useEffect, useState } from "react";
import PageHead from "@/components/PageHead";
import { DollarDeployMark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { Console } from "@/components/work/parts";
import { consoles } from "@/lib/work";

const COLORS: [string, string][] = [
  ["--fg", "reading text"],
  ["--fg-muted", "notes, meta, labels"],
  ["--fg-faint", "decoration only"],
  ["--rule", "hairlines"],
  ["--surface-raised", "palette, frames"],
  ["--surface", "page"],
];
const TEXT = new Set(["--fg", "--fg-muted", "--fg-faint"]);

/** Live value read off the document, so this page can't drift from the CSS. */
function useToken(name: string) {
  const [v, set] = useState("");
  useEffect(() => {
    const read = () => set(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
    read();
    const o = new MutationObserver(read);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => o.disconnect();
  }, [name]);
  return v;
}

function lum(hex: string) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  if (h.length !== 6) return null;
  const c = [0, 2, 4].map((i) => {
    const n = parseInt(h.slice(i, i + 2), 16) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function Swatch({ name, use }: { name: string; use: string }) {
  const v = useToken(name);
  const bg = useToken("--surface");
  const a = lum(v), b = lum(bg);
  const ratio = TEXT.has(name) && a !== null && b !== null ? (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) : null;
  return (
    <div className="dev-swatch small">
      <span className="dev-chip" style={{ background: `var(${name})` }} />
      <code className="t-mono">{name}</code>
      <span className="muted">{use}</span>
      <span className="tabular" style={{ color: ratio !== null && ratio < 4.5 ? "var(--signal)" : undefined }}>
        {v}{ratio !== null && ` · ${ratio.toFixed(2)}:1`}
      </span>
    </div>
  );
}

export default function Dev() {
  return (
    <>
      <PageHead title="Dev" lede="Tokens and patterns, read live from the CSS. Not linked from the site." />

      <section className="section">
        <h2 className="section-label">Colour</h2>
        {COLORS.map(([n, u]) => <Swatch key={n} name={n} use={u} />)}
      </section>

      <section className="section">
        <h2 className="section-label">Type</h2>
        <p>Base 17→20 / 1.3. Titles, body and rows: one size, colour is the hierarchy.</p>
        <p className="muted">Muted: notes, ledes, labels and meta.</p>
        <p className="small">Small 15. Footer and captions.</p>
        <p className="t-mono">Mono 13. Console and code.</p>
        <p>Inline <a className="t-link" href="#">links get a 1px underline</a> at 0.16em.</p>
      </section>

      <section className="section">
        <h2 className="section-label">Logo centring, at 3×: box, optical (used), ink centroid</h2>
        <div className="dev-marks">
          {(["box", "optical", "centroid"] as const).map((c) => (
            <p key={c}><span className="dev-capline" /><DollarDeployMark centring={c} />Dx</p>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-label">Rows</h2>
        <Rows
          items={[
            { name: "DollarDeploy", mark: <DollarDeployMark />, note: "With a company mark", meta: "2025–now", href: "/portfolio/dollardeploy" },
            { name: "Internal link", note: "Meta swaps to Open", meta: "Kind", href: "/portfolio" },
            { name: "External link", note: "Meta swaps to Visit ↗", meta: "Kind", href: "https://example.com" },
            { name: "No link", note: "Static: no dot, no dimming", meta: "2026" },
          ]}
        />
      </section>

      <section className="section">
        <h2 className="section-label">Console</h2>
        <Console console={consoles.mcmove} />
      </section>
    </>
  );
}
