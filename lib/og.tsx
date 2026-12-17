import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import { join } from "path";

// Shared OG card, drawn like the site's own hero: one ink line, then a grey
// one at the same size, on white. Inter is the face the site renders in
// production (Suisse's fallback); Satori needs ttf/otf/woff, not woff2, so a
// copy lives in lib/fonts (OFL 1.1, licence embedded in the file).
export const ogSize = { width: 1200, height: 630 };
export const ogType = "image/png";

const INK = "#111111";
const MUTED = "#767676";
const RULE = "#e9e9e9";

export async function ogCard({ title, lede, section }: { title: string; lede?: string; section?: string }) {
  // Copy into its own ArrayBuffer: a Node Buffer can sit at an offset inside a
  // shared pool, and Satori then reads the wrong bytes ("Unsupported OpenType signature").
  const file = await readFile(join(process.cwd(), "lib", "fonts", "Inter-Regular.ttf"));
  const font = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  const long = (title + (lede ?? "")).length > 110;
  const size = long ? 52 : 64;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#ffffff",
          fontFamily: "Inter",
          letterSpacing: "-0.02em",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: size, lineHeight: 1.15, maxWidth: 1000 }}>
          <span style={{ color: INK }}>{title}</span>
          {lede && <span style={{ color: MUTED }}>{lede}</span>}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: `2px solid ${RULE}`,
            paddingTop: 28,
            fontSize: 30,
            letterSpacing: "-0.01em",
          }}
        >
          <span style={{ color: INK }}>zeriax</span>
          <span style={{ color: MUTED }}>{section ?? "zeriax.com"}</span>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Inter", data: font, weight: 400, style: "normal" }] },
  );
}
