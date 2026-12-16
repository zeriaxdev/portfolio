import type { ReactNode } from "react";
import PierreFileIcon from "@/components/PierreFileIcon";

/** The panel from the Paper design: header (icon, name, +/− counts, actions) over a framed body. */
export default function CodeFrame({
  name, lang, add, del, unchanged, actions, children,
}: {
  name: string; lang?: string; add?: number; del?: number; unchanged?: number; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="code">
      <figcaption className="code-head">
        <PierreFileIcon name={name} lang={lang} className="code-icon" />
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
