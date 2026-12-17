import type { AnchorHTMLAttributes, CSSProperties } from "react";
import { brandFor, brandTones, type Brand } from "@/lib/brand";

/** A normal underlined link. If it points at a known site (GitHub, GameBanana…)
    it gets that site's logo, and on hover the logo and text take the brand's
    colour, made readable for the current theme. */
export default function BrandLink({ href = "", brand, children, className = "", ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { brand?: Brand }) {
  const b = brand ?? brandFor(href);
  const external = /^https?:/.test(href);
  const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  if (!b) return <a href={href} className={className || undefined} {...ext} {...rest}>{children}</a>;
  const t = brandTones(b.hex);
  return (
    <a href={href} className={`brand-link ${className}`} style={{ "--brand-l": t.light, "--brand-d": t.dark } as CSSProperties} {...ext} {...rest}>
      <svg className="brand-icon" viewBox="0 0 24 24" aria-hidden><path d={b.path} /></svg>
      {children}
    </a>
  );
}
