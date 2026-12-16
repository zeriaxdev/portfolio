"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeHotkey } from "@/hooks/useThemeHotkey";

const links = [
  { href: "/portfolio", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/socials", label: "Contact" },
] as { href: string; label: string; external?: boolean }[];

export default function CornerNav() {
  useThemeHotkey();
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="site-nav" aria-label="Primary">
      <div className="site-nav-inner">
        <Link href="/" className="site-nav-name" aria-current={active("/") ? "page" : undefined}>
          zeriax
        </Link>
        <nav className="site-nav-links" aria-label="Main">
          {links.map(({ href, label, external }) =>
            external ? (
              <a key={href} href={href} className="site-nav-link" target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ) : (
              <Link key={href} href={href} className="site-nav-link" aria-current={active(href) ? "page" : undefined}>
                {label}
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
