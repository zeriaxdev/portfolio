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
  if (href.includes("github.com/")) return "GitHub ↗";
  return "Visit ↗";
}

/** The site's one list: name, muted note, meta. Hover dims the rest of the list. */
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
              <div className={item.mark && !contact ? "row has-mark" : "row"}>{body}</div>
            ) : href.startsWith("/") && !/\.\w+$/.test(href) ? (
              <Link href={href} className={item.mark && !contact ? "row has-mark" : "row"}>{body}</Link>
            ) : (
              <a href={href} className={item.mark && !contact ? "row has-mark" : "row"} {...(href.startsWith("http") ? { target: "_blank", rel: `noopener noreferrer${item.rel ? ` ${item.rel}` : ""}` } : {})}>
                {body}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
