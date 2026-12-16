export type RepoStats = { repo: string; stars: number; language: string | null; pushed: string; release: string | null };

/** Public repo facts for project pages. Fetched at build, refreshed daily; null on any failure. */
export async function repoStats(href?: string): Promise<RepoStats | null> {
  const repo = href?.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1];
  if (!repo) return null;
  const init = {
    headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : undefined,
    next: { revalidate: 86400 },
  };
  try {
    const [r, rel] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}`, init),
      fetch(`https://api.github.com/repos/${repo}/releases/latest`, init),
    ]);
    if (!r.ok) return null;
    const j = await r.json();
    const release = rel.ok ? (await rel.json()).tag_name ?? null : null;
    return { repo, stars: j.stargazers_count, language: j.language, pushed: j.pushed_at, release };
  } catch {
    return null;
  }
}
