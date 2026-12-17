import { projects } from "@/lib/projects";

/* What the site shows of projects beyond lib/projects.ts: real output and
   captures, plus the DollarDeploy case. Nothing here is mocked up. */

/** A console line: [text, colour]. Colours: p prompt, c command, k subcommand,
 *  f flag, s string, n number, b boolean, d dim. Unmarked text is plain. */
export type Seg = [string, ("p" | "c" | "k" | "f" | "s" | "n" | "b" | "d")?];
/** `kind` picks the header glyph and line numbers; `hl` lists 0-based lines to highlight. */
export type Console = { label: string; lines: Seg[][]; kind?: "shell" | "json"; hl?: number[] };

/** Real output. Whitespace in help text is condensed and long values are
 *  trimmed with "…"; solidtime-cli ran against its own demo server, whose
 *  entries are invented test data. */
export const consoles = {
  solidtime: {
    label: "solidtime-cli",
    hl: [7],
    lines: [
      [["$ ", "p"], ["solidtime ", "c"], ["report ", "k"], ["--from ", "f"], ["2026-01-01 ", "n"], ["--to ", "f"], ["2026-01-31", "n"]],
      [["2026-01-01 .. 2026-01-31", "d"]],
      [],
      [["Mobile App  "], ["12.50 h  ", "n"], ["€1375.00", "s"]],
      [["Website     "], ["11.50 h  ", "n"], ["€1092.50", "s"]],
      [["Internal    "], ["2.50 h   ", "n"], ["€0.00", "s"]],
      [],
      [["TOTAL       ", "c"], ["26.50 h  ", "n"], ["€2467.50", "s"]],
    ],
  },
  solidtimeDelete: {
    label: "solidtime-cli",
    hl: [6],
    lines: [
      [["$ ", "p"], ["solidtime ", "c"], ["delete ", "k"], ["--from ", "f"], ["2026-01-01 ", "n"], ["--to ", "f"], ["2026-01-31 ", "n"], ["--project ", "f"], ["Internal", "s"]],
      [["DATE            TIME         HOURS  PROJECT", "d"]],
      [["Fri 2026-01-16  14:00–16:00  "], ["2:00", "n"], ["   Internal"]],
      [["Thu 2026-01-15  08:30–09:00  "], ["0:30", "n"], ["   Internal"]],
      [],
      [["2 entries, 2:30 h", "d"]],
      [["Dry run: ", "k"], ["would delete 2 entries. Re-run with "], ["--yes", "f"], [" to apply."]],
    ],
  },
  mcmove: {
    label: "mcmove",
    lines: [
      [["$ ", "p"], ["mcmove ", "c"], ["--help", "f"]],
      [["Commands:", "d"]],
      [["  sync    ", "k"], ["Push: patch a server's /mods to match the local instance"]],
      [["  pull    ", "k"], ["Reverse: download the server's mods into your local instance"]],
      [["  update  ", "k"], ["Check Modrinth for newer mod versions…"]],
    ],
  },
  // metalport's three commands, from its README.
  metalport: {
    label: "metalport",
    kind: "shell",
    lines: [
      [["$ ", "p"], ["tools/metalport ", "c"], ["lookup ", "k"], ["\"Bopl Battle\"", "s"], ["          # Steam app ID and depot", "d"]],
      [["$ ", "p"], ["tools/metalport ", "c"], ["check ", "k"], ["/path/to/Windows/game", "s"], ["   # go/no-go, builds nothing", "d"]],
      [["$ ", "p"], ["tools/metalport ", "c"], ["port ", "k"], ["/path/to/Windows/game", "s"], ["    # builds ports/<Game>/<Game>.app", "d"]],
    ],
  },
  kruoka: {
    label: "k-ruoka-scraper",
    kind: "json",
    hl: [2],
    lines: [
      [["{", "d"]],
      [["  \"name\"", "f"], [": "], ["\"Oddlygood Barista…\"", "s"], [","]],
      [["  \"price\"", "f"], [": "], ["1.99", "n"], [","]],
      [["  \"unitPrice\"", "f"], [": "], ["1.99", "n"], [","]],
      [["  \"isDomestic\"", "f"], [": "], ["true", "b"]],
      [["}", "d"]],
    ],
  },
  // Monday's lunch at MAYK, 20 Oct 2026; meal ids left out.
  menu: {
    label: "menu-api",
    lines: [
      [["$ ", "p"], ["curl ", "c"], ["localhost:3000/mayk/menu", "s"]],
      [["\"menus\"", "f"], [": [{"]],
      [["  \"name\"", "f"], [": "], ["\"Lounas\"", "s"], [","]],
      [["  \"meals\"", "f"], [": ["]],
      [["    { "], ["\"name\"", "f"], [": "], ["\"Bolognesekastike, pasta\"", "s"], [" },"]],
      [["    { "], ["\"name\"", "f"], [": "], ["\"Soijabolognesekastike, pasta\"", "s"], [" }"]],
      [["  ]"]],
      [["}]"]],
    ],
  },
} satisfies Record<string, Console>;

/** The console each project shows on /portfolio and on its own page. */
export const projectConsole: Partial<Record<string, keyof typeof consoles>> = {
  metalport: "metalport",
  "solidtime-cli": "solidtimeDelete",
  mcmove: "mcmove",
  "k-ruoka-scraper": "kruoka",
  "menu-api": "menu",
};

/** Projects kept in the data but not shown on the site. */
export const hidden = new Set(["peek", "zenith"]);

/** Projects shown in lists. DollarDeploy lives under Experience instead. */
export const listed = projects.filter((p) => !hidden.has(p.slug) && p.slug !== "dollardeploy");

export type Side = { src: string; label: string; alt: string };

export const ddCase = {
  before: {
    src: "/work/dd-landing-before",
    label: "Aug 2026",
    alt: "DollarDeploy landing in August 2026: centred headline “You built an internal tool. Now ship it to real users.”, a prompt box and four suggestion chips.",
  } satisfies Side,
  after: {
    src: "/work/dd-landing-after",
    label: "Now",
    alt: "DollarDeploy landing now: “Your Apps. Your Infra. Zero DevOps.” on the left, a dithered blue landscape on the right, two buttons below.",
  } satisfies Side,
  landingNote: "Less generic: dithering and a pixel serif",
  pricingNote: "Each plan's dither lights up on hover",
  landing: "https://dollardeploy.com",
  pricing: "https://dollardeploy.com/pricing",
};

export const pricingMotion = {
  src: "dd-pricing-hover",
  w: 1216,
  h: 600,
  label:
    "Screen recording of the DollarDeploy pricing cards: as the pointer moves across each plan's button, that card's dithered background shifts to the plan's colour.",
};

/** Detail page when there is drafted copy, else the outbound link. */
export const projectHref = (p: (typeof projects)[number]) => (p.overview ? `/portfolio/${p.slug}` : p.href);

/** Ways to reach me. `icon` keys map to marks in components/Marks.tsx. */
export const contact: { label: string; handle: string; href: string; icon: string }[] = [
  { label: "Email", handle: "contact@zeriax.com", href: "mailto:contact@zeriax.com", icon: "email" },
  { label: "LinkedIn", handle: "egor-gaynutdinov", href: "https://www.linkedin.com/in/egor-gaynutdinov/", icon: "linkedin" },
  { label: "GitHub", handle: "zeriaxdev", href: "https://github.com/zeriaxdev", icon: "github" },
  { label: "X", handle: "@zeriaxdev", href: "https://x.com/zeriaxdev", icon: "x" },
  { label: "Bluesky", handle: "@zeriax.com", href: "https://bsky.app/profile/zeriax.com", icon: "bluesky" },
  { label: "PGP", handle: "F915 0CF8", href: "/pgpkey.txt", icon: "pgp" },
];
