import type { ReactNode } from "react";
import { createFileTreeIconResolver } from "@pierre/trees";

// Pierre's resolver picks the icon for a file name (package.json → npm, next.config.ts → Next.js).
const { resolveIcon } = createFileTreeIconResolver({ set: "complete", colored: true });

/** A Pierre file icon from the sprite <PierreSprite /> puts on the page. */
function FileIcon({ name, lang }: { name: string; lang?: string }) {
  const icon = resolveIcon("file-tree-icon-file", /\.\w+$/.test(name) ? name : `file.${lang || "txt"}`);
  return (
    <svg className="code-icon" data-icon={icon.token} width={16} height={16} viewBox={icon.viewBox ?? "0 0 16 16"} aria-hidden>
      <use href={`#${icon.name}`} />
    </svg>
  );
}

/** The panel from the Paper design: header (icon, name, +/− counts, actions) over a framed body. */
export default function CodeFrame({
  name, lang, add, del, unchanged, actions, children,
}: {
  name: string; lang?: string; add?: number; del?: number; unchanged?: number; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="code">
      <figcaption className="code-head">
        <FileIcon name={name} lang={lang} />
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
