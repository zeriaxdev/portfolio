import type { ReactNode } from "react";

/** Title in ink, optional lede in muted. Same size: colour is the hierarchy. */
export default function PageHead({ title, lede, children }: { title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {lede != null && <div className="page-lede">{lede}</div>}
      {children}
    </header>
  );
}
