export type RepoStats = { repo: string; stars: number; languages: { name: string; share: number }[]; pushed: string; release: string | null; latest: { message: string; date: string; url: string; additions: number | null; deletions: number | null } | null };

/** Public repo facts for project pages. Fetched at build, refreshed daily; null on any failure. */
export async function repoStats(href?: string): Promise<RepoStats | null> {
  const repo = href?.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1];
  if (!repo) return null;
  const init = {
    headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : undefined,
    next: { revalidate: 86400 },
  };
  try {
    const [r, rel, langs, commits] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}`, init),
      fetch(`https://api.github.com/repos/${repo}/releases/latest`, init),
      fetch(`https://api.github.com/repos/${repo}/languages`, init),
      fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, init),
    ]);
    if (!r.ok) return null;
    const j = await r.json();
    const release = rel.ok ? (await rel.json()).tag_name ?? null : null;
    const bytes: Record<string, number> = langs.ok ? await langs.json() : j.language ? { [j.language]: 1 } : {};
    const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
    const languages = Object.entries(bytes).map(([name, b]) => ({ name, share: b / total })).sort((a, b) => b.share - a.share);
    const c = commits.ok ? (await commits.json())[0] : null;
    // The list endpoint has no line counts; one more call for the latest commit's.
    const detail = c ? await fetch(`https://api.github.com/repos/${repo}/commits/${c.sha}`, init).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
    const latest = c
      ? {
          message: String(c.commit.message).split("\n")[0],
          date: c.commit.committer?.date ?? c.commit.author?.date,
          url: c.html_url,
          additions: detail?.stats?.additions ?? null,
          deletions: detail?.stats?.deletions ?? null,
        }
      : null;
    return { repo, stars: j.stargazers_count, languages, pushed: j.pushed_at, release, latest };
  } catch {
    return null;
  }
}
