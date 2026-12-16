import type { ReactNode } from "react";

/** Plain page header: mono label, title, optional lede. */
export default function PageHead({
  label,
  title,
  lede,
  children,
}: {
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  seed?: number | string;
  children?: ReactNode;
}) {
  return (
    <header className="page-head">
      {label !== title && <p className="t-label page-label">{label}</p>}
      <h1 className="page-title">{title}</h1>
      {lede != null && (typeof lede === "string" ? <p className="page-lede">{lede}</p> : <div className="page-lede">{lede}</div>)}
      {children}
    </header>
  );
}
