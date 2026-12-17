import type { Metadata } from "next";
import { Geist_Mono, Inter, Newsreader } from "next/font/google";
import ClientShell from "@/components/ClientShell";
import DevEsqia from "@/components/DevEsqia";
import { canEdit } from "@/lib/can-edit";
import "./globals.css";

// Fallback for Suisse: same x-height and cap height; Inter Tight ran ~7% narrower.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Serif for definitions and quotes only.
const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteDescription =
  "Egor Gaynutdinov (zeriax): product designer at DollarDeploy in Helsinki, and side projects.";

export const metadata: Metadata = {
  metadataBase: new URL("https://zeriax.com"),
  title: {
    default: "Egor Gaynutdinov · zeriax",
    template: "%s · zeriax",
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Egor Gaynutdinov · zeriax",
    description: siteDescription,
    type: "website",
    url: "/",
    siteName: "zeriax",
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: "Egor Gaynutdinov · zeriax",
    description: siteDescription,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        {/* Profile verification for accounts no longer listed on the page. */}
        <link rel="me" href="https://mementomori.social/@zeriax" />
        <link rel="me" href="https://matrix.to/#/@egorrg:matrix.org" />
        {/* Trial fonts are local-only (gitignored folders, test licences). Never linked in production. */}
        {process.env.NEXT_PUBLIC_TRIAL_FONTS === "1" && (
          <>
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href="/fonts/suisse-trial/trial.css" />
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href="/fonts/trials/trials.css" />
            <link rel="stylesheet" href="/fonts/trials2/trials.css" />
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href="/fonts/trial/trial.css" />
          </>
        )}
      </head>
      {/* Font variables live on <html>: the :root theme stacks reference them, and a
          variable that points at one defined lower down is invalid (that silently
          dropped every font to system-ui). */}
      <body className="antialiased">
        <ClientShell>{children}</ClientShell>
        {/* Edit posts on the page in dev: ⌘⌥E. Not over Tailscale Funnel (lib/can-edit.ts). */}
        {(await canEdit()) && <DevEsqia />}
      </body>
    </html>
  );
}
