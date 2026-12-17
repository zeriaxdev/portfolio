import { siChromewebstore, siDiscord, siFirefoxbrowser, siGamebanana, siGithub, siItchdotio, siModrinth, siNpm, siSteam } from "simple-icons";

type Icon = { path: string; hex: string };
const BRANDS: Record<string, Icon> = {
  gamebanana: siGamebanana, steam: siSteam, github: siGithub, chromewebstore: siChromewebstore,
  firefox: siFirefoxbrowser, npm: siNpm, discord: siDiscord, modrinth: siModrinth, itch: siItchdotio,
};

/* Brand colour for the hover, or the text colour when the brand is black or
   white (GitHub, Steam) and would vanish in one of the themes. */
function brandColor(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.08 || lum > 0.9 ? undefined : `#${hex}`;
}

export type ProjectAction = { label: string; href: string; brand?: string };

/** Buttons under a project's intro: a Download for the latest release, then any store or mod-site links. */
export default function ProjectLinks({ actions = [], release, repo }: { actions?: ProjectAction[]; release?: string | null; repo?: string }) {
  const all: (ProjectAction & { download?: boolean })[] = [
    ...(release && repo ? [{ label: `Download ${release}`, href: `${repo}/releases/latest`, download: true }] : []),
    ...actions,
  ];
  if (!all.length) return null;
  return (
    <div className="project-links">
      {all.map((a) => {
        const icon = a.brand ? BRANDS[a.brand] : undefined;
        const color = icon ? brandColor(icon.hex) : undefined;
        return (
          <a key={a.href} className={a.download ? "project-link is-download" : "project-link"} href={a.href} target="_blank" rel="noopener noreferrer" style={color ? ({ "--brand": color } as React.CSSProperties) : undefined}>
            {icon && <span className="icon"><svg viewBox="0 0 24 24" aria-hidden><path d={icon.path} /></svg></span>}
            {a.label}
            <span className="arrow" aria-hidden>{a.download ? "↓" : "↗"}</span>
          </a>
        );
      })}
    </div>
  );
}
