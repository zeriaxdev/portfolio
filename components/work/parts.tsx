import Link from "next/link";
import type { ReactNode } from "react";
import CodeFrame from "@/components/CodeFrame";
import type { Console as C } from "@/lib/work";

/** Real output from a project, in the same panel as blog code. JSON gets line numbers. */
export function Console({ console: { label, lines, kind = "shell", hl = [] } }: { console: C }) {
  const json = kind === "json";
  return (
    <CodeFrame name={json ? `${label}.json` : label} lang={json ? "json" : "sh"}>
      <pre className="code-body">
        <code>
          {lines.map((line, i) => (
            <span key={i} className={hl.includes(i) ? "line hl" : "line"}>
              {json && <span className="ln" aria-hidden>{i + 1}</span>}
              <span className="lc">
                {line.length === 0 ? " " : line.map(([text, tone], j) => <span key={j} className={tone ? `tone-${tone}` : undefined}>{text}</span>)}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </CodeFrame>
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

/* GitHub linguist colours for the languages these repos use; grey otherwise. */
const LANG_COLOR: Record<string, string> = {
  Python: "#3572A5", TypeScript: "#3178c6", JavaScript: "#f1e05a", "C#": "#178600", C: "#555555", "C++": "#f34b7d",
  "Objective-C": "#438eff", Swift: "#F05138", Shell: "#89e051", Rust: "#dea584", Go: "#00ADD8", HTML: "#e34c26",
  CSS: "#663399", Kotlin: "#A97BFF", GDScript: "#355570", "Objective-C++": "#6866fb", Lua: "#000080", Java: "#b07219", Dockerfile: "#384d54", MDX: "#fcb32c",
};

/** GitHub-style language split: a thin bar, then the top languages with shares. */
export function Languages({ languages }: { languages: { name: string; share: number }[] }) {
  const top = languages.filter((l) => l.share >= 0.01).slice(0, 4);
  const rest = 1 - top.reduce((a, l) => a + l.share, 0);
  const parts = rest > 0.005 ? [...top, { name: "Other", share: rest }] : top;
  const pct = (n: number) => `${n < 0.1 ? (n * 100).toFixed(1) : Math.round(n * 100)}%`;
  return (
    <span className="langs">
      <span className="langs-bar" aria-hidden>
        {parts.map((l) => <span key={l.name} style={{ flexGrow: l.share, background: LANG_COLOR[l.name] ?? "var(--fg-faint)" }} />)}
      </span>
      <span className="langs-list">
        {parts.map((l) => (
          <span key={l.name}><i style={{ background: LANG_COLOR[l.name] ?? "var(--fg-faint)" }} />{l.name} <span className="muted">{pct(l.share)}</span></span>
        ))}
      </span>
    </span>
  );
}
