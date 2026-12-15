"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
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
    <header className="corner-bar">
      <div className="corner-group">
        <Link className="nav-link nav-home" href="/" aria-current={pathname === "/" ? "page" : undefined}>
          zeriax
        </Link>
      </div>

      <nav className="corner-group" aria-label="Main">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} className="nav-link" aria-current={pathname.startsWith(href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>

      <div className="corner-group corner-group-end">
        <a className="nav-link" href="https://github.com/zeriaxdev/" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </div>
    </header>
  );
}
