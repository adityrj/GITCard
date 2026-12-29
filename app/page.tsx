"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Check,
  CircleHelp,
  Download,
  Link2,
  LoaderCircle,
  Moon,
  Sun,
  X,
  CodeXml,
  Palette,
  Maximize2,
} from "lucide-react";
import { Card, Mark, themes } from "./card";
import type { Profile } from "../lib/github";

const sample: Profile = {
  name: "Alex Morgan",
  login: "alexmorgan",
  bio: "Full-stack developer • Building tools for the open web.",
  avatar: "",
  followers: 2846,
  following: 186,
  repos: 94,
  stars: 5372,
  languages: ["TypeScript", "JavaScript", "Python", "CSS", "Shell"].map(
    (name, i) => ({ name, count: [42, 23, 14, 9, 6][i] }),
  ),
};
const issues = process.env.NEXT_PUBLIC_ISSUES_URL;
const support = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
async function download(svg: SVGSVGElement, name: string) {
  const img = new Image();
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    }),
  );
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 2280;
    canvas.height = 1260;
    canvas.getContext("2d")!.drawImage(img, 0, 0, 2280, 1260);
    const a = document.createElement("a");
    a.download = name + "-gitcard.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
export default function Home() {
  const [dark, setDark] = useState(false),
    [index, theme] = useState(0),
    [user, input] = useState(""),
    [profile, set] = useState(sample);
  const [busy, loading] = useState(false),
    [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [saving, save] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    preview = useRef<HTMLDivElement>(null),
    zoom = useRef<HTMLDialogElement>(null);
  function sync(p: Profile, i: number) {
    const params = new URLSearchParams({ theme: themes[i][0].toLowerCase() });
    if (p !== sample) params.set("user", p.login);
    history.replaceState(null, "", "?" + params);
  }
  async function search(login: string, i: number, signal?: AbortSignal) {
    loading(true);
    fail("");
    tell("");
    try {
      const res = await fetch(
        "/api/profile?user=" + encodeURIComponent(login.trim()),
        { signal },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (!signal?.aborted) {
        set(data);
        input(data.login);
        sync(data, i);
      }
    } catch (e) {
      if (!signal?.aborted)
        fail(
          e instanceof Error &&
            !(e instanceof TypeError || e instanceof SyntaxError)
            ? e.message
            : "Connection failed. Please try again.",
        );
    } finally {
      if (!signal?.aborted) loading(false);
    }
  }
  useEffect(() => {
    setDark(localStorage.getItem("mode") === "dark");
    const params = new URLSearchParams(location.search),
      login = params.get("user");
    const i = Math.max(
      0,
      themes.findIndex((t) => t[0].toLowerCase() === params.get("theme")),
    );
    theme(i);
    const controller = new AbortController();
    if (login) {
      input(login);
      void search(login, i, controller.signal);
    }
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => tell(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const card = <Card p={profile} index={index} demo={profile === sample} />;
  return (
    <div className={"site " + (dark ? "dark" : "")}>
      <header>
        <nav className="wrap flex items-center justify-between">
          <strong className="flex items-center gap-2">
            <span className="logo">
              <CodeXml size={24} />
            </span>
            GitCard
          </strong>
          <div className="flex items-center gap-5">
            <button onClick={() => dialog.current?.showModal()}>
              <CircleHelp />
              Support
            </button>
            <span className="divider" />
            <button
              aria-label="Toggle color mode"
              onClick={() => {
                localStorage.setItem("mode", dark ? "light" : "dark");
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </nav>
      </header>
      <main className="wrap">
        <section>
          <h1>
            Your GitHub,
            <br />
            <span>in a card.</span>
          </h1>
          <p>
            Turn your GitHub profile into a shareable developer card in seconds.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void search(user, index);
            }}
          >
            <label htmlFor="user">GitHub username</label>
            <div className="field flex items-center gap-3">
              <Mark />
              <input
                id="user"
                placeholder="Enter username"
                required
                maxLength={39}
                value={user}
                onChange={(e) => input(e.target.value)}
                disabled={busy}
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <button className="primary" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Fetching profile…
                </>
              ) : (
                <>
                  Generate card
                  <ArrowRight />
                </>
              )}
            </button>
            {error && <div role="alert">{error}</div>}
          </form>
          <fieldset disabled={busy}>
            <legend>
              <Palette />
              Card theme
            </legend>
            <div className="flex justify-between">
              {themes.map(([name, b, c, h], i) => (
                <button
                  key={name}
                  aria-pressed={index === i}
                  onClick={() => {
                    theme(i);
                    sync(profile, i);
                    tell("");
                  }}
                >
                  <span
                    style={{
                      background:
                        "linear-gradient(135deg," +
                        b +
                        " 15%," +
                        c +
                        " 65%," +
                        h +
                        ")",
                    }}
                  >
                    {index === i && <Check />}
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
        </section>
        <article>
          <div className="stage">
            <div className="flex justify-between items-center">
              <b>
                <i />
                Live preview
              </b>
              <button
                aria-label="Expand card"
                onClick={() => zoom.current?.showModal()}
              >
                <Maximize2 />
              </button>
            </div>
            <div ref={preview} className={"card " + (busy ? "opacity-50" : "")}>
              {card}
            </div>
            <small>
              {profile === sample ? "Sample profile" : "@" + profile.login} ·
              2280 × 1260 PNG
            </small>
          </div>
          <div className="actions flex gap-3">
            <button
              className="solid"
              disabled={busy || saving}
              onClick={async () => {
                save(true);
                try {
                  await download(
                    preview.current!.querySelector("svg")!,
                    profile.login,
                  );
                } catch {
                  tell("Export failed. Please retry in another browser.");
                } finally {
                  save(false);
                }
              }}
            >
              <Download />
              {saving ? "Exporting…" : "Download PNG"}
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                sync(profile, index);
                try {
                  await navigator.clipboard.writeText(location.href);
                  tell("Link copied");
                } catch {
                  tell("Copy the link from your address bar.");
                }
              }}
            >
              {notice === "Link copied" ? <Check /> : <Link2 />}
              {notice === "Link copied" ? notice : "Copy link"}
            </button>
          </div>
          <output>{notice === "Link copied" ? "" : notice}</output>
        </article>
      </main>
      <footer className="wrap flex justify-between items-center">
        <span className="flex gap-2 items-center">
          <Mark />
          Powered by GitHub API
        </span>
        <span>No sign-in required</span>
      </footer>
      <dialog ref={dialog}>
        <button
          className="float-right"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>Support</h2>
        <p>
          Use a public GitHub username without the @. If GitHub limits requests,
          try again later. Stars and top languages are based on public owned
          repositories, including forks.
        </p>
        {support ? (
          <a href={"mailto:" + support}>{support}</a>
        ) : issues ? (
          <a href={issues}>Open a GitHub issue</a>
        ) : (
          <p>
            For help, contact the site owner through this deployment’s GitHub
            repository under Issues.
          </p>
        )}
      </dialog>
      <dialog ref={zoom} className="zoom">
        <button
          aria-label="Close preview"
          onClick={() => zoom.current?.close()}
        >
          <X />
        </button>
        {/* Reuse the rendered card without duplicating SVG IDs. */}
        <img
          alt="Expanded developer card"
          ref={(el) => {
            if (el && preview.current)
              el.src =
                "data:image/svg+xml;charset=utf-8," +
                encodeURIComponent(
                  new XMLSerializer().serializeToString(
                    preview.current.querySelector("svg")!,
                  ),
                );
          }}
        />
      </dialog>
    </div>
  );
}
