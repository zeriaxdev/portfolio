import fs from "node:fs/promises";
import path from "node:path";

export type RepoStats = {
  repo: string;
  stars: number;
  languages: { name: string; share: number }[];
  pushed: string;
  release: string | null;
  latest: { sha?: string; message: string; date: string; url: string; additions: number | null; deletions: number | null } | null;
};

/* GitHub allows 60 unauthenticated requests an hour, and a project page needs
   5, so dev reloads run out fast. Each repo's last good stats are saved to
   .next/cache/github: reused for an hour, and used instead whenever GitHub
   refuses (rate limit, outage), so pages never drop back to less detail.
   A GITHUB_TOKEN in .env.local raises the limit to 5,000 an hour. */
const DIR = path.join(process.cwd(), ".next/cache/github");
const FRESH_MS = 60 * 60 * 1000;
type Saved = { at: number; stats: RepoStats };

const file = (repo: string) => path.join(DIR, `${repo.replace("/", "__")}.json`);
async function load(repo: string): Promise<Saved | null> {
  try { return JSON.parse(await fs.readFile(file(repo), "utf8")) as Saved; } catch { return null; }
}
async function save(repo: string, stats: RepoStats) {
  try {
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(file(repo), JSON.stringify({ at: Date.now(), stats } satisfies Saved));
  } catch { /* read-only filesystem: just skip saving */ }
}

/** Public repo facts for project pages; null only if GitHub never answered for this repo. */
export async function repoStats(href?: string): Promise<RepoStats | null> {
  const repo = href?.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1];
  if (!repo) return null;
  const saved = await load(repo);
  if (saved && Date.now() - saved.at < FRESH_MS) return saved.stats;
  const old = saved?.stats;

  const init = {
    headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : undefined,
    next: { revalidate: 86400 },
  };
  const get = (p: string) => fetch(`https://api.github.com/repos/${repo}${p}`, init).catch(() => null);
  try {
    const [r, rel, langs, commits] = await Promise.all([get(""), get("/releases/latest"), get("/languages"), get("/commits?per_page=1")]);
    if (!r?.ok) return old ?? null; // limited or down: last good copy
    const j = await r.json();

    // 404 means "no release"; any other failure keeps what we had.
    const release = rel?.ok ? (await rel.json()).tag_name ?? null : rel?.status === 404 ? null : old?.release ?? null;

    let languages = old?.languages ?? [];
    if (langs?.ok) {
      const bytes: Record<string, number> = await langs.json();
      const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
      languages = Object.entries(bytes).map(([name, b]) => ({ name, share: b / total })).sort((a, b) => b.share - a.share);
    } else if (!languages.length && j.language) languages = [{ name: j.language, share: 1 }];

    let latest = old?.latest ?? null;
    const c = commits?.ok ? (await commits.json())[0] : null;
    if (c) {
      // The list has no line counts: one more call, skipped if we already have this commit's.
      const prev = old?.latest;
      const known = prev && prev.sha === c.sha && prev.additions != null ? prev : null;
      const detail = known ? null : await get(`/commits/${c.sha}`).then((x) => (x?.ok ? x.json() : null));
      latest = {
        sha: c.sha,
        message: String(c.commit.message).split("\n")[0],
        date: c.commit.committer?.date ?? c.commit.author?.date,
        url: c.html_url,
        additions: known?.additions ?? detail?.stats?.additions ?? null,
        deletions: known?.deletions ?? detail?.stats?.deletions ?? null,
      };
    }

    const stats: RepoStats = { repo, stars: j.stargazers_count, languages, pushed: j.pushed_at, release, latest };
    await save(repo, stats);
    return stats;
  } catch {
    return old ?? null;
  }
}
