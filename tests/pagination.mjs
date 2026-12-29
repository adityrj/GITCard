import test from "node:test";
import assert from "node:assert/strict";
import { lookup } from "../lib/github.ts";

test("counts all pages, skips unclassified languages and sorts ties", async () => {
  const repos = Array.from({ length: 101 }, (_, id) => ({
    id,
    language: id === 100 ? null : id % 2 ? "Go" : "Rust",
    stargazers_count: id,
  }));
  const urls = [];
  const result = await lookup("octocat", async (url) => {
    urls.push(url);
    if (!url.includes("/repos?"))
      return Response.json({ login: "octocat", public_repos: 101 });
    const start = (Number(new URL(url).searchParams.get("page")) - 1) * 100;
    return Response.json(repos.slice(start, start + 100));
  });
  assert.equal(urls.length, 3);
  assert.equal(result.stars, 5050);
  assert.deepEqual(result.languages, [
    { name: "Go", count: 50 },
    { name: "Rust", count: 50 },
  ]);
});
test("rejects incomplete totals", async () => {
  await assert.rejects(
    lookup("octocat", async (url) =>
      Response.json(url.includes("/repos?") ? [] : { public_repos: 1 }),
    ),
    { status: 503 },
  );
});
test("handles invalid names and upstream errors", async () => {
  await assert.rejects(lookup("bad/name"), { status: 400 });
  for (const status of [403, 404, 429, 500])
    await assert.rejects(
      lookup("octocat", async () => new Response(null, { status })),
      { status: status === 404 ? 404 : status === 500 ? 502 : 429 },
    );
});
