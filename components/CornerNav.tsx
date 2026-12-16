"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeHotkey } from "@/hooks/useThemeHotkey";

const links = [
  { href: "/portfolio", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/socials", label: "Contact" },
];

export default function CornerNav() {
  useThemeHotkey();
  const pathname = usePathname();

  return (
    <header className="site-nav">
      <Link href="/" className="site-nav-name" aria-current={pathname === "/" ? "page" : undefined}>zeriax</Link>
      <nav className="site-nav-links" aria-label="Main">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname.startsWith(href) ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
