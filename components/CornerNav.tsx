"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeHotkey } from "@/hooks/useThemeHotkey";

// Writing stays dev-only until there are real posts.
const links = [
  { href: "/portfolio", label: "Work" },
  ...(process.env.NODE_ENV === "development" ? [{ href: "/blog", label: "Writing" }] : []),
  { href: "/socials", label: "Contact" },
];

export default function CornerNav() {
  useThemeHotkey();
  const pathname = usePathname();

  return (
    <header className="site-nav">
      <Link href="/" className="site-nav-name" aria-label="zeriax, home" aria-current={pathname === "/" ? "page" : undefined}>
        zer<span className="wm-i">i<span className="row-base" aria-hidden /></span>ax
      </Link>
      <nav className="site-nav-links" aria-label="Main">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname.startsWith(href) ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
