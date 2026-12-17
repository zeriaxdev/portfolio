"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "@/components/ThemeProvider";
import CornerNav from "@/components/CornerNav";
import CommandPalette from "@/components/CommandPalette";
import Footer from "@/components/Footer";
import RowDot from "@/components/RowDot";

// Dev-only design tool: loaded on demand, so dialkit never ships to production.
const DesignTweaker =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("@/components/DesignTweaker"), { ssr: false })
    : () => null;

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ThemeProvider>
      <div className="shell">
        <CornerNav />
        <CommandPalette />
        <main key={pathname} className="site-main">
          {children}
          <RowDot />
        </main>
        <Footer />
        <DesignTweaker />
      </div>
    </ThemeProvider>
  );
}
