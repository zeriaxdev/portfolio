import Link from "next/link";
import type { ReactNode } from "react";

export type RowItem = {
  name: ReactNode;
  href?: string;
  note?: ReactNode;
  meta?: ReactNode;
  mark?: ReactNode;
  rel?: string;
};

/** What the click does, shown in place of the meta on hover. */
function action(href: string) {
  if (href.startsWith("mailto:")) return "Write";
  if (/\.(txt|pdf|asc)$/.test(href)) return "Download ↓";
  if (href.startsWith("/") || href.startsWith("#")) return "Open";
  return "Visit ↗";
}

/** The site's one list: name, muted note, meta. Hover dims the rest of the page. */
export default function Rows({ items, variant }: { items: RowItem[]; variant?: "contact" }) {
  const contact = variant === "contact";
  return (
    <ul className={contact ? "rows rows-contact" : "rows"}>
      {items.map((item, i) => {
        const body = (
          <>
            <span className="row-name">{item.mark}{item.name}<span className="row-base" aria-hidden /></span>
            <span className="row-note">{item.note}</span>
            <span className="row-meta">
              <span>{item.meta}</span>
              {item.href && !contact && <span className="row-act" aria-hidden>{action(item.href)}</span>}
            </span>
          </>
        );
        const { href } = item;
        return (
          <li key={i}>
            {!href ? (
              <div className="row">{body}</div>
            ) : href.startsWith("/") && !/\.\w+$/.test(href) ? (
              <Link href={href} className="row">{body}</Link>
            ) : (
              <a href={href} className="row" {...(href.startsWith("http") ? { target: "_blank", rel: `noopener noreferrer${item.rel ? ` ${item.rel}` : ""}` } : {})}>
                {body}
              </a>
            )}
          </li>
        );
      })}
      <li className="row-dot" aria-hidden />
    </ul>
  );
}

/** A 1em company tile. `children` is an inline SVG drawn in currentColor, or a letter. */
export function Mark({ children, label }: { children: ReactNode; label: string }) {
  return <span className="mark" role="img" aria-label={label}>{children}</span>;
}

export function DollarDeployMark() {
  return (
    <Mark label="DollarDeploy">
      <svg viewBox="-0.7 15.5 112.3 109" aria-hidden>
        <path d="M21.6 15.5h90v87.3L89.2 81.1V37.2H44Z" fill="currentColor" />
        <path d="M44 37.2l45.2 43.9v43.4L-.7 37.2Z" fill="currentColor" />
      </svg>
    </Mark>
  );
}
