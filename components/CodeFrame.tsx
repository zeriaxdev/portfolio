import type { ReactNode } from "react";
import { siBun, siCss, siGnubash, siGo, siJavascript, siJson, siMarkdown, siMdx, siNpm, siPython, siRust, siSwift, siTypescript } from "simple-icons";

const ICONS: Record<string, { path: string }> = {
  ts: siTypescript, tsx: siTypescript, js: siJavascript, jsx: siJavascript, json: siJson, css: siCss,
  sh: siGnubash, bash: siGnubash, shell: siGnubash, md: siMarkdown, mdx: siMdx, rs: siRust, rust: siRust,
  go: siGo, swift: siSwift, py: siPython, python: siPython, npm: siNpm, bun: siBun,
};

/** Icon from the file name first (package.json → npm), then the language. */
export function iconFor(name: string, lang?: string) {
  if (/package(-lock)?\.json$/.test(name)) return siNpm;
  const ext = /\.(\w+)$/.exec(name)?.[1];
  return ICONS[ext ?? ""] ?? ICONS[lang ?? ""];
}

/** The panel from the Paper design: header (icon, name, +/− counts, actions) over a framed body. */
export default function CodeFrame({
  name, lang, add, del, unchanged, actions, children,
}: {
  name: string; lang?: string; add?: number; del?: number; unchanged?: number; actions?: ReactNode; children: ReactNode;
}) {
  const icon = iconFor(name, lang);
  return (
    <figure className="code">
      <figcaption className="code-head">
        {icon && (
          <svg className="code-icon" viewBox="0 0 24 24" aria-hidden><path d={icon.path} /></svg>
        )}
        <span className="code-name">{name}</span>
        {add != null && (
          <span className="code-stats tabular">
            <span className="add">+{add}</span>
            <span className="del">−{del}</span>
          </span>
        )}
        {actions}
      </figcaption>
      <div className="code-frame">
        {unchanged ? <div className="code-pill">{unchanged} unchanged lines</div> : null}
        {children}
      </div>
    </figure>
  );
}
