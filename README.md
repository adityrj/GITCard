# GitCard

Generate a themed PNG or share a live view of a public GitHub profile. Built with Next.js App Router, TypeScript and Tailwind CSS. No database or sign-in required.

## Run locally

Use Node.js 24 LTS and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Enter a username, generate the card and select a theme. The initial example is illustrative. Shared links fetch current data when opened, subject to caching. PNGs capture a snapshot.

## How it works

GET /api/profile?user=octocat calls GitHub REST /users/{username} and paginates /users/{username}/repos in batches of 100. Stars sum stargazers across owned public repositories including forks. Languages are ranked by the number of repositories reporting each primary language. Unclassified repositories contribute stars only. Long text may be shortened to fit the image.

The server fetches the avatar separately for PNG rendering and falls back to initials if unavailable. Successful responses can be cached for five minutes with ten minutes of stale revalidation. Large accounts may exceed the request time limit or GitHub quota. Try again later for rate limits.

## Deployment and support

Push the project to GitHub and import it in Vercel using the Next.js defaults. Configure environment variables before deploying.

- GITHUB_TOKEN is optional. Use a server-only token with public read access for higher rate limits. Keep .env.local out of Git.
- NEXT_PUBLIC_SUPPORT_EMAIL is the public contact address in Support. Set it to a monitored mailbox and redeploy when it changes.

For help, use Support in the app or open an issue in the hosting repository with your browser, reproduction steps and the public username. Never include tokens.

## Verification

Run `npm test` for mocked API tests, then `npm run build` and `npm start`. Smoke-test a public username, invalid input, theme changes, mobile layout, PNG export and a copied link in another tab. Clipboard access requires HTTPS or localhost.

MIT licensed. See LICENSE.
# GITCard
