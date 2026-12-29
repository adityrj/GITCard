const {
  VERCEL_GIT_REPO_OWNER: owner,
  VERCEL_GIT_REPO_SLUG: repo,
  VERCEL_GIT_PROVIDER: provider,
} = process.env;
export default {
  env: {
    NEXT_PUBLIC_ISSUES_URL:
      provider === "github" && owner && repo
        ? `https://github.com/${owner}/${repo}/issues`
        : "",
  },
};
