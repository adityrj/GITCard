import { test } from "node:test";
import assert from "node:assert/strict";
import { lookup } from "../lib/github.ts";
const profile = {
  login: "test",
  name: null,
  bio: null,
  public_repos: 0,
  followers: 3,
  following: 1,
};
test("rejects invalid user names before network access", async () => {
  for (const name of ["", "-bad", "a/b", "a--b", "x".repeat(40)])
    await assert.rejects(
      lookup(name, () => assert.fail()),
      { status: 400 },
    );
});
test("handles empty profiles and missing fields", async () => {
  const result = await lookup("test", async () => Response.json(profile));
  assert.equal(result.name, "test");
  assert.equal(result.stars, 0);
  assert.deepEqual(result.languages, []);
});
test("totals stars and ranks known primary languages across pages", async () => {
  const repos = Array.from({ length: 101 }, (_, id) => ({
    id,
    stargazers_count: id,
    language: id < 60 ? "Go" : id === 100 ? null : "C",
  }));
  const calls = [];
  const result = await lookup("test", async (url) => {
    calls.push(url);
    return Response.json(
      calls.length === 1
        ? { ...profile, public_repos: 101 }
        : url.endsWith("page=1")
          ? repos.slice(0, 100)
          : repos.slice(100),
    );
  });
  assert.equal(calls.length, 3);
  assert.match(calls[2], /per_page=100&page=2$/);
  assert.equal(result.stars, 5050);
  assert.deepEqual(result.languages, [
    { name: "Go", count: 60 },
    { name: "C", count: 40 },
  ]);
});
test("does not display incomplete totals", async () => {
  await assert.rejects(
    lookup("test", async (url) =>
      Response.json(
        url.includes("/repos?") ? [] : { ...profile, public_repos: 3 },
      ),
    ),
    { status: 503 },
  );
});
for (const [status, expected] of [
  [404, 404],
  [403, 429],
  [429, 429],
  [500, 502],
])
  test("maps GitHub status " + status, async () => {
    await assert.rejects(
      lookup("test", async () => new Response(null, { status })),
      { status: expected },
    );
  });
test("embeds avatar data for offline export", async () => {
  const result = await lookup("test", async (url) =>
    url.includes("avatars.")
      ? new Response("abc", { headers: { "content-type": "image/png" } })
      : Response.json({
          ...profile,
          avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
        }),
  );
  assert.equal(result.avatar, "data:image/png;base64,YWJj");
});
