export type Group = "design" | "tools" | "archive";

export interface Project {
  /** App icon for rows and the page title, per theme. */
  logo?: { light: string; dark: string };
  slug: string;
  name: string;
  /** One line for list rows. Keep it under ~45 characters. */
  note: string;
  /** Right-hand meta in rows: what kind of thing it is. */
  kind: string;
  group: Group;
  description: string;
  /** Outbound link: repo, crate or site. Omitted for private repos. */
  href?: string;
  tags: string[];
  featured?: boolean;
  image?: { src: string; w: number; h: number; alt: string };
  /** Drafted from the repo README. A project without one has no detail page. */
  overview?: string;
  highlights?: string[];
  /** Extra fact rows for the page foot, e.g. a private repo or a store listing that isn't live yet. */
  links?: { name: string; note: string; href?: string; icon?: string }[];
  /** Extra headed parts for projects with more to say: text, rows, or both. */
  /** An interactive "how it works": a diagram whose lines light up as you step
      through the stages (components/work/StepThrough.tsx). Facts from the README. */
  walkthrough?: {
    title: string;
    intro?: string;
    /** The diagram, one string per line, shown in a code panel. */
    diagram: { label: string; lines: string[] };
    steps: { title: string; text: string; lines: number[]; stat?: { value: string; label: string } }[];
  };
  /** Text in overview, highlights and sections may use [links](url), which get the site's logo, and `code`. */
  sections?: {
    title: string;
    text?: string;
    /** A GitHub-style notice under the title. */
    notice?: { type: "note" | "tip" | "important" | "warning" | "caution"; text: string };
    /** tone colours the meta as a status: ok, warn, new, bad, note, cyan, pink. */
    rows?: { name: string; note: string; meta?: string; tone?: string }[];
  }[];
}

export const projects: Project[] = [
  {
    slug: "metalport",
    name: "metalport",
    note: "Windows Unity games on Apple Silicon",
    kind: "Tooling",
    group: "tools",
    featured: true,
    description: "Run Windows-only Unity games natively on Apple Silicon with Metal.",
    href: "https://github.com/zeriaxdev/metalport",
    tags: ["Python", "Metal", "Unity"],
    overview:
      "metalport takes the Windows copy of a Unity game you own, puts its data into Unity’s own Mac player of the exact same version, and translates its Direct3D 11 shaders to Metal, once, on your Mac. The result is a native app: no Rosetta, no Wine, no CrossOver, with the Steam overlay, invites, Cloud saves and mods working.",
    walkthrough: {
      title: "How a port is built",
      intro: "A Unity game’s data (scenes, assets, scripts, shaders) is mostly the same on every platform. Four things aren’t: the player, the .NET libraries, the shader code and the native plugins. metalport replaces exactly those.",
      diagram: {
        label: "port.py",
        lines: [
          "Windows depot      ─clone─►  Data/",
          "Unity Mac player   ───────►  MacOS/",
          "Mono libs (macOS)  ───────►  Managed/",
          "D3D11 ─HLSLcc─► Metal ────►  Shaders",
          "native stand-ins   ───────►  Plugins/",
          "codesign -s -      ───────►  Game.app",
        ],
      },
      steps: [
        {
          title: "Fetch Unity’s Mac player",
          text: "The player must be the game’s exact Unity version. The Mac class libraries only ship inside Unity’s 5 GB editor package, so metalport reads its table of contents with a range request and streams out just the part it needs.",
          lines: [1],
          stat: { value: "~100 MB", label: "kept from a 5 GB download" },
        },
        {
          title: "Assemble the app",
          text: "The Windows data is cloned into a Mac app (an APFS clone, so no extra disk until it’s patched). Libraries that call Win32 are swapped for their macOS builds, and a same-size byte patch tells Unity to use Metal instead of Direct3D.",
          lines: [0, 2],
          stat: { value: "22", label: "class libraries swapped for R.E.P.O." },
        },
        {
          title: "Translate the shaders",
          text: "Every Direct3D 11 shader program goes through Unity’s own open-source HLSLcc compiler. Unity strips the reflection data HLSLcc needs, so metalport rebuilds it from the bytecode’s own declarations.",
          lines: [3],
          stat: { value: "5,826 / 5,871", label: "R.E.P.O. shader programs translated" },
        },
        {
          title: "Add Metal next to Direct3D",
          text: "The Metal programs are appended to each Shader object beside the Direct3D ones, never by re-saving whole files: that broke Photon and the animators. Every other object’s bytes are checked unchanged.",
          lines: [3],
          stat: { value: "59 / 59", label: "match Unity’s own Metal output" },
        },
        {
          title: "Stand in for Windows plugins",
          text: "Windows DLLs can’t load on a Mac. Steam gets the Mac library, Discord a no-op, Photon voice real Opus behind a small shim: Apple’s arm64 passes variadic arguments on the stack, so the codec read garbage until it was wrapped.",
          lines: [4],
          stat: { value: "1", label: "calling-convention bug, found the hard way" },
        },
        {
          title: "Sign and launch",
          text: "The finished app is signed on your Mac, re-signed after every change, and launches from Steam or the Applications folder like any other app.",
          lines: [5],
        },
      ],
    },
    sections: [
      {
        title: "Games",
        notice: { type: "note", text: "Start with a Unity Mono game on the Built-in or URP pipeline. HDRP is experimental and IL2CPP is out of scope." },
        rows: [
          { name: "R.E.P.O.", note: "Local play, online hosting and mods", meta: "Playable", tone: "ok" },
          { name: "Outer Wilds", note: "Giant’s Deep renders black from far away", meta: "With issues", tone: "warn" },
          { name: "Lethal Company", note: "Hosts LAN games with mods", meta: "Experimental", tone: "new" },
          { name: "ULTRAKILL", note: "Menu, tutorial and level 0-1", meta: "Experimental", tone: "new" },
        ],
      },
      {
        title: "What works",
        rows: [
          { name: "Shaders", note: "Vertex and pixel, D3D11 to Metal", meta: "Works", tone: "ok" },
          { name: "Steam", note: "Overlay, rich presence, Cloud saves", meta: "Works", tone: "ok" },
          { name: "Mods", note: "BepInEx 5, Thunderstore profiles", meta: "Works", tone: "ok" },
          { name: "Multiplayer", note: "Hosting works; joining a friend untested", meta: "Partial", tone: "warn" },
          { name: "Compute shaders", note: "Selected Unity 2021 and 2022 data", meta: "Partial", tone: "warn" },
        ],
      },
    ],
  },
  {
    slug: "wiki-refresh",
    name: "Wiki Refresh",
    note: "Wikipedia, a little quieter",
    kind: "Extension",
    group: "design",
    featured: true,
    logo: { light: "/work/wiki-refresh-mark-light.svg", dark: "/work/wiki-refresh-mark-dark.svg" },
    description: "A side project: a browser extension that makes Wikipedia a little quieter to read.",
    tags: ["TypeScript", "Chrome", "Firefox"],
    image: {
      src: "/work/wiki-refresh-article.webp",
      w: 2880,
      h: 1612,
      alt: "A Wikipedia article with Wiki Refresh: Contents on the left, the article in the middle, Tools on the right.",
    },
    overview:
      "A fun side project. I read a lot of Wikipedia and wanted it a bit quieter, so I made an extension that restyles it: softer type, rounder cards, a Contents sidebar that follows along. The look leans heavily on Juxtopposed’s Wikipedia redesign on Figma Community (CC BY 4.0), which I kept coming back to, and a few layout ideas, like the fixed Contents with a dot on the current section, come from Modern for Wikipedia. One switch turns it all off.",
    highlights: [
      "Four themes: Default, Paper, Dark and Night. The dark ones use Wikipedia’s own night mode, so tables and templates follow",
      "Sans, serif or mono, seven text sizes, five line spacings and three column widths",
      "A topic map of the articles around the one you’re reading, and related reads at the end",
      "Citations, short links, QR, PDF and Wikidata in one Tools column",
    ],
    links: [
      { name: "Chrome Web Store", note: "Coming soon", icon: "extension" },
      { name: "Source", note: "Private for now", icon: "github" },
    ],
  },
  {
    slug: "wilma-refresh",
    name: "Wilma Refresh",
    note: "A dark mode for Wilma",
    kind: "Extension",
    group: "design",
    description: "A browser extension that gives Wilma, the Finnish school portal, a dark mode and calmer styles.",
    tags: ["TypeScript", "Design system"],
    overview:
      "Wilma is the school portal I open every day, and I wanted a dark mode. This extension restyles the pages Wilma already has from one set of design tokens. Menus, labels and layout stay where they were, so nothing has to be relearned.",
    highlights: [
      "Light and dark from the same tokens",
      "A test checks the contrast of every token pair",
      "Developed against a local proxy of Wilma with live-reloading styles",
    ],
  },
  {
    slug: "tcv-mods",
    name: "tcv-mods",
    note: "Multiplayer mods for The Choicer Voicer",
    kind: "Mod",
    group: "tools",
    featured: true,
    description: "Online multiplayer, an in-game pack browser and video saving for The Choicer Voicer.",
    href: "https://github.com/zeriaxdev/tcv-mods",
    tags: ["GDScript", "Python", "Godot"],
    image: {
      src: "/work/tcv-mods-packs.jpg",
      w: 2000,
      h: 1126,
      alt: "The Community Packs browser inside The Choicer Voicer, listing downloadable dub packs.",
    },
    overview:
      "Mods for The Choicer Voicer, a small party game I love. Everything fits into the game’s own menus, buttons and fonts, so it feels like part of the game rather than bolted on. The installer builds a modded copy and never touches the original; on a Mac it builds a native app from the Windows download.",
    walkthrough: {
      title: "What the Mac installer does",
      intro: "The game only ships for Windows. One double-click builds a native Mac app from your own download, with the mods you pick.",
      diagram: {
        label: "Install on Mac.command",
        lines: [
          "own the game?    y",
          "Downloads/     ►  TCV 0.5.3 .zip",
          "mods?          ►  pick from 4",
          "build tools    ►  Godot 4.4.1, GDRE",
          "~/Applications ►  The Choicer Voicer",
          "Online (F9)    ►  UDP 7654",
        ],
      },
      steps: [
        {
          title: "Find your copy",
          text: "Download the game’s Windows ZIP from your itch.io library and leave it in Downloads. If it’s somewhere else, drag it onto the installer window.",
          lines: [0, 1],
          stat: { value: "0.5.3", label: "the standard Windows download" },
        },
        {
          title: "Pick the mods",
          text: "Community Packs, Multiplayer, Save as video and Translations. Press Enter to take each one. Multiplayer needs Community Packs, and Save as video needs FFmpeg.",
          lines: [2],
          stat: { value: "4", label: "features, each optional" },
        },
        {
          title: "Fetch the build tools",
          text: "Godot 4.4.1 and GDRETools 2.6.3 from their official GitHub releases, each checked against a fixed SHA-256 hash and cached, so later builds are faster.",
          lines: [3],
          stat: { value: "~330 MB", label: "once, the first time" },
        },
        {
          title: "Build a native app",
          text: "The app lands in the Applications folder in your home folder. Your original download is never changed. Allow the microphone the first time it opens.",
          lines: [4],
        },
        {
          title: "Play online",
          text: "Open Online (F9). One player hosts, everyone else joins by address. Tailscale is the easiest way to play over the internet, and everyone needs the same port.",
          lines: [5],
          stat: { value: "7654", label: "default UDP port" },
        },
        {
          title: "Update later",
          text: "Nothing updates on its own. Run the new installer: your old app stays until the new one is built and signed, then goes to the Trash. Packs, dubs and settings aren’t touched.",
          lines: [4],
        },
      ],
    },
    highlights: [
      "Community Packs: search, download and remove GameBanana packs from the main menu",
      "Online multiplayer for Gameshow and Dub Mode, with packs shared across the lobby",
      "Save a dub as an MP4 with your voice mixed in",
      "Caption translations that sit under the pack’s original line",
      "Also published on [GameBanana](https://gamebanana.com/mods/741068)",
    ],
  },
  {
    slug: "buckshot-roulette-mac",
    name: "buckshot-roulette-mac",
    note: "Your Steam copy, native on Mac",
    kind: "macOS",
    group: "tools",
    description: "Unofficial native macOS build of Buckshot Roulette from your own Steam copy.",
    href: "https://github.com/zeriaxdev/buckshot-roulette-mac",
    tags: ["C", "Godot", "macOS"],
    overview:
      "Buckshot Roulette is Windows-only on Steam. This installer takes the copy you already own and builds a native Mac app from it on your own Mac: Metal graphics, the Steam overlay, invites, achievements and online lobbies with Windows players, no Wine or CrossOver. There are no game files in the download, and the game checks with Steam that you own it every time it starts.",
    walkthrough: {
      title: "What the installer does",
      intro: "One double-click, about two minutes. Everyone builds their own copy from the game they already own, so nothing in the download is the game.",
      diagram: {
        label: "Install Buckshot Roulette.command",
        lines: [
          "own the game?     y",
          "steam console  ►  download_depot",
          "build tools    ►  Godot, GodotSteam",
          "game data      ►  fixes + MAC page",
          "Steam library  ►  Play button",
          "~/Applications ►  Buckshot Roulette",
        ],
      },
      steps: [
        {
          title: "Check you own it",
          text: "The installer asks first, and the finished game asks Steam again every time it starts, quitting if your account doesn’t own Buckshot Roulette. A courtesy check, not DRM.",
          lines: [0],
          stat: { value: "0", label: "game files in the download" },
        },
        {
          title: "Get the Windows build from Steam",
          text: "The first time, it opens Steam’s console and shows one line to paste. Steam downloads the Windows depot to your own Mac.",
          lines: [1],
          stat: { value: "~800 MB", label: "Windows depot, from your Steam account" },
        },
        {
          title: "Fetch the build tools",
          text: "Godot 4.4 and the official GodotSteam plug-in, checked against their checksums and cached, so later builds skip this step.",
          lines: [2],
          stat: { value: "~250 MB", label: "once, the first time" },
        },
        {
          title: "Build the Mac app",
          text: "The game’s scenes, models, textures and audio stay as shipped. It adds Godot 4.4 fixes for a few scripts, the table’s rendering and scene-change crashes, plus a MAC page in Options with an FPS limit and Fill Screen.",
          lines: [3],
          stat: { value: "4.1 → 4.4", label: "Godot version, for a native Metal renderer" },
        },
        {
          title: "Add a Play button to Steam",
          text: "Optional. Steam lists the game as Windows-only, so it shows Install on a Mac; the installer adds a Mac launch option to this one game’s entry and touches nothing else.",
          lines: [4],
        },
        {
          title: "Play, and update later",
          text: "The app lands in your Applications folder. Running the installer again checks GitHub for a newer version, and your old app stays until the new one is built and checked.",
          lines: [5],
        },
      ],
    },
    sections: [
      {
        title: "What the installer adds",
        text: "The game’s scenes, models, textures and audio stay exactly as shipped.",
        rows: [
          { name: "Steam", note: "The official GodotSteam plug-in", meta: "Overlay, lobbies" },
          { name: "Ownership check", note: "Asks Steam at every start", meta: "Not DRM" },
          { name: "Godot 4.4 fixes", note: "Scripts, rendering, crashes", meta: "Metal" },
          { name: "MAC page", note: "FPS limit, Fill Screen for 16:10", meta: "Options" },
          { name: "Discord", note: "Shows you playing", meta: "Status" },
        ],
      },
    ],
  },
  {
    slug: "dollardeploy",
    name: "DollarDeploy",
    note: "Landing, pricing and the app, at work",
    kind: "Work",
    group: "design",
    description:
      "Product design at work: landing, pricing, app shell, settings and the AI agent.",
    href: "https://dollardeploy.com",
    tags: ["Next.js", "TypeScript", "Design"],
    overview:
      "Where I work, part-time since March 2025. DollarDeploy takes an app from a Git repo to a server you own: it provisions the server, sets up HTTPS and redeploys on every push. I design in the codebase, so the designs ship as I draw them: over a thousand commits to the product since June 2025, across the marketing site, nearly every screen of the app, and the AI agent.",
    highlights: [
      "Rebuilt the landing twice, the second time around what the product does instead of its price",
      "A settings kit (rows, sections, tables, search) that the rest of the app now borrows",
      "The AI agent’s chat, where approvals show the actual diff before anything changes",
    ],
    sections: [
      {
        title: "In the product",
        rows: [
          { name: "Settings", note: "Kit, search, members, API keys, themes", meta: "143 commits" },
          { name: "AI agent", note: "Approvals with diffs, repo chips, search", meta: "106 commits" },
          { name: "App pages", note: "Overview, builds, health, file browser", meta: "101 commits" },
          { name: "Servers", note: "Setup wizard, Health, Services, Inspection", meta: "58 commits" },
          { name: "Dashboard", note: "First-run setup card, overview, empty states", meta: "15 commits" },
          { name: "App shell", note: "Floating core, resizable rail, dark surfaces" },
        ],
      },
      {
        title: "Marketing",
        rows: [
          { name: "Landing", note: "Ops AI demo, agents, dithered line art", meta: "108 commits" },
          { name: "Pricing", note: "Bill slider, rolling prices, plan cards", meta: "21 commits" },
          { name: "Agents page", note: "MCP, CLI and API as a tutorial" },
          { name: "Blog and social", note: "Dithered covers and share cards" },
          { name: "Integrations", note: "Redesigned in the landing style" },
        ],
      },
      {
        title: "Platform",
        rows: [
          { name: "Templates", note: "Gitea, ntfy, Stirling PDF, vLLM, cobalt", meta: "98 commits" },
          { name: "Providers", note: "Vultr integration and Bun support for apps" },
          { name: "Design system", note: "Ladle stories, greys, dialogs, toasts" },
          { name: "Fixes", note: "Task permissions, deletion protection" },
        ],
      },
    ],
  },
  {
    slug: "archrice",
    name: "archrice",
    note: "My Arch and bspwm dotfiles",
    kind: "Dotfiles",
    group: "archive",
    description:
      "My dotfiles — the Arch, bspwm and polybar setup I lived in for years.",
    href: "https://github.com/zeriaxdev/archrice",
    tags: ["Shell", "Linux", "bspwm"],
    overview:
      "My dotfiles from the years I spent in the Linux rabbit hole. bspwm tiles the windows, sxhkd catches the hotkeys, polybar draws the bar, rofi launches things and kitty is the terminal, with picom compositing over the top and zsh underneath. Entirely non-proprietary.",
    highlights: [
      "bspwm for tiling and sxhkd for hotkeys, with polybar as the status bar and rofi as launcher and window switcher",
      "kitty as the terminal — icat for inline images, pfetch for system info",
      "cava for audio visualisation, picom for compositing, betterlockscreen for the lock screen",
      "brillo and pamixer for backlight and volume; setxkbmap set up for fi/ru",
      "Nerd Fonts required for polybar’s glyphs",
    ],
  },
  {
    slug: "k-ruoka-scraper",
    name: "k-ruoka-scraper",
    note: "Grocery prices as an API and MCP",
    kind: "API",
    group: "tools",
    featured: true,
    description:
      "K-Ruoka grocery scraper: REST API, CLI and MCP server, with Redis-backed price tracking.",
    href: "https://github.com/zeriaxdev/k-ruoka-scraper",
    tags: ["TypeScript", "Bun", "Redis", "MCP"],
    overview:
      "Product search and price tracking for K-Ruoka. It scrapes the K-Ruoka API, serves the result as a REST API, and accumulates price history over time in Redis. Built on Bun, and also exposed as a CLI and an MCP server.",
    highlights: [
      "Endpoints for product search, store lookup, single products and price history",
      "Track and untrack individual products; history accrues in Redis as prices move",
      "Basket comparison — POST a list of items and get the whole basket priced against a store",
      "Every price-bearing endpoint takes a storeId, falling back to KRUOKA_STORE_ID",
      "Health check reports Redis status alongside the API’s own",
    ],
  },
  {
    slug: "zenith",
    name: "zenith",
    note: "Native Minecraft launcher in Rust",
    kind: "macOS",
    group: "tools",
    description:
      "Lightweight native macOS Minecraft launcher, written in Rust with GPUI.",
    href: "https://github.com/zeriaxdev/zenith",
    tags: ["Rust", "GPUI", "macOS"],
    overview:
      "A native Minecraft launcher for macOS in Rust, built on GPUI — the GPU-accelerated UI framework behind Zed. Early and actively built: Vanilla, Fabric and Quilt launch today, with Forge/NeoForge and Modrinth modpacks on the roadmap.",
    highlights: [
      "Reads Mojang’s real version manifest rather than a hardcoded list",
      "Downloads the client jar, libraries (respecting OS/arch rules), natives and assets, in parallel",
      "Builds the java classpath and arguments for both modern and legacy version formats",
      "Mod loaders through their own meta APIs, with inheritsFrom merging",
      "Microsoft sign-in end to end: device-code OAuth, Xbox Live, XSTS, Minecraft — offline mode until an Azure app ID is approved",
      "Single instance with start/stop control and a live, copyable console of launcher and game output",
    ],
  },
  {
    slug: "mcmove",
    name: "mcmove",
    note: "Minecraft mods to a server over SFTP",
    kind: "CLI",
    group: "tools",
    description:
      "Moves worlds, mods and configs from a local Minecraft instance to a Pelican/Pterodactyl server over SFTP.",
    href: "https://github.com/zeriaxdev/mcmove",
    tags: ["Rust", "SFTP", "CLI"],
    overview:
      "Getting a single-player or Modrinth instance onto a hosted game server normally means a slow web file manager, or copying as root and then fixing ownership by hand. mcmove goes over the panel’s SFTP from your machine instead, so files land owned by the server user by construction — no root, no chown.",
    walkthrough: {
      title: "How a move works",
      intro: "One wizard, over the SFTP every Pelican and Pterodactyl server already has. No root, no web file manager.",
      diagram: {
        label: "mcmove",
        lines: [
          "add-server ►  sftp://…:2022",
          "instance   ►  mods/ config/ saves/",
          "pick       ►  Mods, World, Config",
          "world      ►  level-name in sync",
          "backup?    ►  server files first",
          "upload     ►  as the server user",
        ],
      },
      steps: [
        {
          title: "Save a server",
          text: "Paste the connection string from the panel’s SFTP Details once. Your panel password is never stored: it’s asked when connecting, or you use an SSH key.",
          lines: [0],
          stat: { value: "2022", label: "default SFTP port on the panel" },
        },
        {
          title: "Point at your instance",
          text: "The local folder with mods/, config/ and saves/, from single-player or a Modrinth instance. It’s remembered per server.",
          lines: [1],
        },
        {
          title: "Tick what to move",
          text: "Mods, World and Config, in any mix.",
          lines: [2],
        },
        {
          title: "Keep the world loadable",
          text: "It lists the worlds in saves/, confirms the target name and keeps level-name in server.properties in sync, the usual reason a moved world silently doesn’t load.",
          lines: [3],
        },
        {
          title: "Back up first",
          text: "Before overwriting anything, it offers to back up the server’s current files.",
          lines: [4],
        },
        {
          title: "Upload as the server user",
          text: "SFTP writes as the server user, so ownership is right without root or chown. Mods are patched, not replaced: unchanged ones stay, client-only mods like shaders are kept off the server, and mods added on the server are never touched.",
          lines: [5],
          stat: { value: "0", label: "chown or root needed" },
        },
      ],
    },
    highlights: [
      "Mods are patched, not wiped — it diffs your local instance against the server and only adds, updates or removes what actually changed",
      "Mods you added directly on the server are never touched",
      "Client-only mods (shaders, minimaps, texture packs) are detected and kept off the server so it doesn’t crash",
      "Keeps level-name in server.properties in sync, so the world actually loads",
      "Can back up the server’s current files before overwriting; remembers the instance path per server",
    ],
  },
  {
    slug: "mac-schoolmenu",
    name: "mac-schoolmenu",
    note: "School lunch in the macOS menu bar",
    kind: "macOS",
    group: "tools",
    description:
      "macOS menu-bar app for Finnish school and canteen lunch menus.",
    href: "https://github.com/zeriaxdev/mac-schoolmenu",
    tags: ["Swift", "macOS"],
    overview:
      "A menu-bar app for Finnish school and canteen lunch menus. Icon-only in the bar; click for today and tomorrow inline, with the rest of the week in submenus. Nothing is bundled — the first launch opens the picker.",
    highlights: [
      "Two sources: Jamix’s public kitchen directory, and any wilma-foodmenu instance",
      "Paste a Jamix web link straight in and it reads the customer, kitchen and menu type out of the URL",
      "Three Swift files, no dependencies, no package manager — macOS 13+",
      "Refetched when opened, cached for 30 minutes",
      "Diet codes get tooltips (G → gluteeniton), portions shown in grams",
      "UI strings are Finnish, matching the data",
    ],
  },
  {
    slug: "solidtime-cli",
    name: "solidtime-cli",
    note: "Time tracking from the terminal",
    kind: "CLI",
    group: "tools",
    description:
      "Track time and report hours with solidtime from your terminal.",
    href: "https://github.com/zeriaxdev/solidtime-cli",
    tags: ["Go", "CLI"],
    overview:
      "Track time and report hours with solidtime from the terminal, and give scripts and AI agents a stable, non-interactive interface to it. Works with solidtime.io and self-hosted instances, and every command takes --json.",
    highlights: [
      "Start and stop the timer, add past time, and edit or delete entries",
      "Bulk edits and deletes preview what they matched and change nothing until --yes",
      "The API token is never a command-line argument, so it stays out of your shell history",
      "Reports with period selection, grouping and invoice totals",
      "A doctor command that checks the token, organization and permissions",
    ],
  },
  {
    slug: "menu-api",
    name: "menu-api",
    note: "School lunches as one JSON shape",
    kind: "API",
    group: "tools",
    description:
      "Unified daily menu API for Finnish schools and institutions.",
    href: "https://github.com/zeriaxdev/menu-api",
    tags: ["TypeScript", "Node", "API"],
    overview:
      "Finnish institutions publish their lunch menus as HTML, PDF, iCal and assorted proprietary APIs, none of which agree on anything. This is the middleware that aggregates them and serves one unified JSON shape. It’s what backs the non-Jamix schools in mac-schoolmenu.",
    highlights: [
      "One JSON shape across every provider, whatever the source format",
      "Providers discoverable over a /menus endpoint",
    ],
  },
  {
    slug: "peek",
    name: "peek",
    note: "Private, offline new-tab page",
    kind: "Extension",
    group: "tools",
    description: "Fast, private, offline Chrome new-tab dashboard. GPL-2.",
    href: "https://github.com/zeriaxdev/peek",
    tags: ["TypeScript", "Chrome"],
  },
  {
    slug: "maykbot-ts",
    name: "maykbot-ts",
    note: "My first real project, from 2021",
    kind: "Bot",
    group: "archive",
    description:
      "Discord bot for Maunulan Yhteiskoulu. HSL/Covid/menu/YLE/weather data.",
    href: "https://github.com/libreMayk/maykbot-ts",
    tags: ["Discord.js", "TypeScript"],
  },
  {
    slug: "ruoka-rs",
    name: "ruoka-rs",
    note: "School menu CLI in Rust",
    kind: "CLI",
    group: "archive",
    description:
      "CLI tool to fetch the mayk.fi menu effectively. Blazingly fast!",
    href: "https://crates.io/crates/ruoka-rs",
    tags: ["Rust"],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Work experience, newest first. Kept apart from projects. */
export const experience: { company: string; role: string; years: string; href?: string }[] = [
  { company: "DollarDeploy", role: "Product design & customer solutions", years: "2025–now", href: "/portfolio/dollardeploy" },
  { company: "Startup100", role: "Database and office management", years: "2022", href: "https://startup100.net" },
];

/** Education, shown on the Work page. */
export const education: { school: string; course: string; years: string; href: string }[] = [
  { school: "Omnia", course: "Electricity & automation, double degree", years: "2024–2027", href: "https://www.omnia.fi" },
];

export const groups: { id: Group; label: string }[] = [
  { id: "design", label: "Design" },
  { id: "tools", label: "Tools" },
  { id: "archive", label: "Archive" },
];
