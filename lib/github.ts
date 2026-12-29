export type Profile = {
  login: string;
  name: string;
  bio: string;
  avatar: string;
  followers: number;
  following: number;
  repos: number;
  stars: number;
  languages: { name: string; count: number }[];
};
type Repo = { id: number; language: string | null; stargazers_count: number };
export class LookupError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
export async function lookup(
  username: string,
  request = fetch,
): Promise<Profile> {
  if (
    !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username) ||
    username.includes("--")
  )
    throw new LookupError("Enter a valid GitHub username.", 400);
  const signal = AbortSignal.timeout(25000);
  async function get(path: string) {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitCard",
    };
    if (process.env.GITHUB_TOKEN)
      headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
    const response = await request(
      "https://api.github.com/users/" + username + path,
      { headers, signal, cache: "no-store" },
    );
    if (response.status === 404)
      throw new LookupError(
        "GitHub profile not found. Check the username.",
        404,
      );
    if ([403, 429].includes(response.status))
      throw new LookupError(
        "GitHub request limit reached. Please try again later.",
        429,
      );
    if (!response.ok)
      throw new LookupError("GitHub could not complete this request.", 502);
    return response.json();
  }
  const user = await get("");
  const languages = new Map<string, number>(),
    seen = new Set<number>();
  let stars = 0;
  for (let page = 1; page <= Math.ceil(user.public_repos / 100); page++) {
    const repos: Repo[] = await get(
      "/repos?type=owner&sort=full_name&per_page=100&page=" + page,
    );
    for (const repo of repos) {
      if (seen.has(repo.id)) continue;
      seen.add(repo.id);
      stars += repo.stargazers_count;
      if (repo.language)
        languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
    }
    if (repos.length < 100) break;
  }
  if (seen.size !== user.public_repos)
    throw new LookupError(
      "Repository list changed or was incomplete. Please retry.",
      503,
    );
  let avatar = "";
  if (user.avatar_url?.startsWith("https://avatars.githubusercontent.com/")) {
    try {
      const image = await request(user.avatar_url.split("?")[0] + "?s=320", {
        signal: AbortSignal.timeout(4500),
        redirect: "error",
      });
      const mime = image.headers.get("content-type")?.split(";")[0];
      if (image.ok && mime && /^image\/(jpeg|png|gif|webp)$/.test(mime))
        avatar =
          "data:" +
          mime +
          ";base64," +
          Buffer.from(await image.arrayBuffer()).toString("base64");
    } catch {
      /* Card falls back to initials. */
    }
  }
  return {
    login: user.login,
    name: user.name || user.login,
    bio: user.bio || "",
    avatar,
    followers: user.followers,
    following: user.following,
    repos: user.public_repos,
    stars,
    languages: [...languages]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}
