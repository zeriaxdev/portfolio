import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getBuiltInSpriteSheet } from "@pierre/trees";

let colorCss: string | null = null;

/** Pierre's own file-icon colours, read from @pierre/trees' stylesheet at render
 *  time: --trees-file-icon-color-<token> → its light-dark() palette value. */
function iconColors() {
  if (colorCss != null) return colorCss;
  try {
    const src = readFileSync(join(process.cwd(), "node_modules/@pierre/trees/dist/style.js"), "utf8");
    const palette = Object.fromEntries(
      [...src.matchAll(/--trees-icon-([a-z]+): (light-dark\([^)]*\))/g)].map((m) => [m[1], m[2]])
    );
    colorCss = [...src.matchAll(/--trees-file-icon-color-([a-z-]+): var\(--trees-file-icon-color, (?:var\(--trees-icon-([a-z]+)\)|([^)]+))\)/g)]
      .map((m) => `.code-icon[data-icon="${m[1]}"]{color:${m[2] ? palette[m[2]] : m[3]}}`)
      .join("");
  } catch {
    colorCss = "";
  }
  return colorCss;
}

/** Pierre's built-in file icon sprite and colours, for pages that show code. */
export default function PierreSprite() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: iconColors() }} />
      {/* Not display:none: gradients inside symbols stop rendering there. */}
      <div aria-hidden style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: getBuiltInSpriteSheet("complete") }} />
    </>
  );
}
