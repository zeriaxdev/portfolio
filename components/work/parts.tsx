import Link from "next/link";
import type { ReactNode } from "react";
import type { Console as C } from "@/lib/work";

/** Real output in a dark panel, DollarDeploy-style: header, optional line numbers,
 *  one accent colour for values and the line that matters. */
export function Console({ console: { label, lines, kind = "shell", hl = [] } }: { console: C }) {
  const json = kind === "json";
  return (
    <figure className="code">
      <figcaption className="code-head">
        <span className="code-glyph" aria-hidden>{json ? "{}" : "$"}</span>
        {label}
        <span className="code-kind">{json ? "JSON" : "Terminal"}</span>
      </figcaption>
      <pre className="code-body">
        <code>
          {lines.map((line, i) => (
            <span key={i} className={hl.includes(i) ? "code-line is-hl" : "code-line"}>
              {json && <span className="code-num" aria-hidden>{i + 1}</span>}
              <span className="code-text">
                {line.length === 0 ? " " : line.map(([text, tone], j) => <span key={j} className={tone ? `tone-${tone}` : undefined}>{text}</span>)}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

/** Internal routes through next/link, everything else opens in a new tab. */
export function A({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return <Link href={href} className={className}>{children}</Link>;
  }
  const ext = href.startsWith("http");
  return (
    <a href={href} className={className} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

/** design.how's caption row: a name on the left, a few muted words on the right. */
export function Row({ name, href, note, as: H = "h3" }: { name: string; href: string; note: string; as?: "h2" | "h3" }) {
  return (
    <div className="caption">
      <H><A href={href} className="t-link">{name}</A></H>
      <p className="muted">{note}</p>
    </div>
  );
}
