import type { ReactNode } from "react";

/** Title in ink, optional lede in muted. Same size: colour is the hierarchy. */
export default function PageHead({ title, lede, logo, children }: { title: ReactNode; lede?: ReactNode; logo?: ReactNode; children?: ReactNode }) {
  return (
    <header className={logo ? "page-head has-logo" : "page-head"}>
      {logo && <span className="head-logo" aria-hidden>{logo}</span>}
      <h1>{title}</h1>
      {lede != null && <div className="page-lede">{lede}</div>}
      {children}
    </header>
  );
}
