export type GithubChange = {
  path: string;
  content: string;
  encoding: "utf-8" | "base64";
};

type FetchLike = typeof fetch;

function repoPath() {
  const repo = process.env.GITHUB_REPO?.trim();
  const token = process.env.GITHUB_TOKEN?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  if (!repo || !token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return null;
  return { repo, token, branch };
}

export function githubConfigured(): boolean {
  return repoPath() !== null;
}

async function githubFetch(
  fetchImpl: FetchLike,
  token: string,
  path: string,
  init?: RequestInit,
) {
  const response = await fetchImpl(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "telesna-psihoterapija-cms",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`GitHub je vratio status ${response.status}.`);
  }
  return response.json() as Promise<Record<string, unknown>>;
}

export async function commitToGithub(
  changes: GithubChange[],
  deletions: string[],
  message: string,
  fetchImpl: FetchLike = fetch,
): Promise<string> {
  const auth = repoPath();
  if (!auth) throw new Error("GitHub repozitorijum nije podešen.");
  const { repo, token, branch } = auth;

  const ref = await githubFetch(
    fetchImpl,
    token,
    `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`,
  );
  const commitSha = (ref.object as { sha: string }).sha;
  const current = await githubFetch(
    fetchImpl,
    token,
    `/repos/${repo}/git/commits/${commitSha}`,
  );
  const baseTree = (current.tree as { sha: string }).sha;

  const tree: Record<string, unknown>[] = [];
  for (const change of changes) {
    const blob = await githubFetch(fetchImpl, token, `/repos/${repo}/git/blobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: change.content, encoding: change.encoding }),
    });
    tree.push({
      path: change.path,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    });
  }
  for (const deletion of deletions) {
    tree.push({ path: deletion, mode: "100644", type: "blob", sha: null });
  }

  const nextTree = await githubFetch(fetchImpl, token, `/repos/${repo}/git/trees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ base_tree: baseTree, tree }),
  });
  const nextCommit = await githubFetch(fetchImpl, token, `/repos/${repo}/git/commits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      tree: nextTree.sha,
      parents: [commitSha],
    }),
  });
  await githubFetch(fetchImpl, token, `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sha: nextCommit.sha }),
  });

  if (process.env.VERCEL_DEPLOY_HOOK_URL) {
    await fetchImpl(process.env.VERCEL_DEPLOY_HOOK_URL, { method: "POST" }).catch(
      () => undefined,
    );
  }

  return String(nextCommit.sha);
}

export async function readRepoText(filePath: string, fetchImpl: FetchLike = fetch): Promise<string | null> {
  const bytes = await readRepoBytes(filePath, fetchImpl);
  return bytes ? bytes.toString("utf8") : null;
}

export async function readRepoBytes(
  filePath: string,
  fetchImpl: FetchLike = fetch,
): Promise<Buffer | null> {
  const auth = repoPath();
  if (!auth) return null;
  const response = await fetchImpl(
    `https://api.github.com/repos/${auth.repo}/contents/${filePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}?ref=${encodeURIComponent(auth.branch)}`,
    {
      headers: {
        Authorization: `Bearer ${auth.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "telesna-psihoterapija-cms",
      },
      cache: "no-store",
    },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub je vratio status ${response.status}.`);
  const data = (await response.json()) as { content?: string; encoding?: string };
  if (!data.content || data.encoding !== "base64") return null;
  return Buffer.from(data.content.replace(/\n/g, ""), "base64");
}

export async function listPagePaths(fetchImpl: FetchLike = fetch): Promise<string[]> {
  const auth = repoPath();
  if (!auth) return [];
  const tree = await githubFetch(
    fetchImpl,
    auth.token,
    `/repos/${auth.repo}/git/trees/${encodeURIComponent(auth.branch)}?recursive=1`,
  );
  const entries = (tree.tree as { path: string; type: string }[]) ?? [];
  return entries
    .filter((item) => item.type === "blob" && /^content\/pages\/[a-z0-9-]+\.json$/.test(item.path))
    .map((item) => item.path);
}
