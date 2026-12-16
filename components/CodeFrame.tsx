import { IconBrackets, IconFileCode, IconFileText, IconTerminal } from "@pierre/icons";
import type { ReactNode } from "react";

/** Pierre file icon for a file name or language, the way @pierre/diffs picks them. */
function FileIcon({ name, lang }: { name: string; lang?: string }) {
  const ext = /\.(\w+)$/.exec(name)?.[1] ?? lang ?? "";
  const props = { size: 16, className: "code-icon", "aria-hidden": true } as const;
  if (/^(json|jsonc)$/.test(ext)) return <IconBrackets {...props} />;
  if (/^(sh|bash|zsh|shell|console)$/.test(ext)) return <IconTerminal {...props} />;
  if (/^(md|mdx|txt)$/.test(ext)) return <IconFileText {...props} />;
  return <IconFileCode {...props} />;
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
