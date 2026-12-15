import type { Metadata } from "next";
import { Geist_Mono, Inter_Tight } from "next/font/google";
import ClientShell from "@/components/ClientShell";
import "./globals.css";

// Inter Tight: the free stand-in for the neo-grotesk. A licensed Söhne
// replaces it by loading /fonts/trial/trial.css locally (never committed).
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteDescription =
  "zeriax — software engineer building web apps, CLI tools, and Discord bots. Self-hosting and free software enthusiast.";

export const metadata: Metadata = {
  metadataBase: new URL("https://zeriax.com"),
  title: {
    default: "zeriax",
    template: "%s · zeriax",
  },
  description: siteDescription,
  openGraph: {
    title: "zeriax",
    description: siteDescription,
    type: "website",
    url: "https://zeriax.com",
    siteName: "zeriax",
  },
  twitter: {
    card: "summary",
    title: "zeriax",
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {process.env.NEXT_PUBLIC_TRIAL_FONTS === "1" && (
          <>
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href="/fonts/trial/trial.css" />
          </>
        )}
        {process.env.NEXT_PUBLIC_SUISSE_TRIAL_FONTS === "1" && (
          <>
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href="/fonts/suisse-trial/trial.css" />
          </>
        )}
      </head>
      <body
        className={`${interTight.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
