// Turns the built site (.output) into plain static files in dist/ for GitHub Pages and Vercel.
// Starts the built server, crawls every internal link from the home page, saves each page as
// <path>.html and <path>/index.html, copies the public assets and writes 404.html. Run after `npm run build`, with the same PAGES_BASE (GitHub Pages only).
import { spawn } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = (process.env.PAGES_BASE || "/").replace(/\/?$/, "/");
const PORT = 4399;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT = "dist";

const server = spawn(process.execPath, [".output/server/index.mjs"], { env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: "inherit" });
const stop = () => server.kill();

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { await fetch(ORIGIN + BASE); return; } catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  throw new Error("Server did not start");
}

async function save(rel, html) {
  const file = path.join(OUT, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

try {
  await waitForServer();
  await rm(OUT, { recursive: true, force: true });
  await cp(".output/public", OUT, { recursive: true });

  const seen = new Set();
  // Every page is listed, so a direct address opens even when no page links to it.
  const pages = JSON.parse(await readFile("scripts/pages.json", "utf8"));
  const queue = pages.map((p) => BASE + p.slice(1));
  const failed = [];
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    const res = await fetch(ORIGIN + url, { redirect: "manual" });
    if (res.status !== 200) { failed.push(`${url} ${res.status}`); continue; }
    const html = await res.text();
    const rel = url.slice(BASE.length).replace(/\/$/, "");
    await save(rel ? `${rel}/index.html` : "index.html", html);
    if (rel && BASE !== "/") await save(`${rel}.html`, html); // GitHub Pages: so /page opens without a redirect to /page/
    for (const m of html.matchAll(/href="([^"#?]+)/g)) {
      let href = m[1];
      if (!href.startsWith(BASE) || /\.[a-z0-9]+$/i.test(href)) continue;
      href = href.replace(/\/$/, "") || BASE;
      if (href + "/" === BASE) href = BASE;
      if (!seen.has(href)) queue.push(href);
    }
  }

  const notFound = await fetch(ORIGIN + BASE + "this-page-does-not-exist");
  await save("404.html", await notFound.text());

  if (BASE !== "/") {
    await writeFile(path.join(OUT, ".nojekyll"), "");
    // The gh-pages branch is already finished, so Vercel should not try to build it.
    await writeFile(path.join(OUT, "vercel.json"), JSON.stringify({ git: { deploymentEnabled: false } }));
  }

  console.log(`Exported ${seen.size - failed.length} pages to ${OUT}/ (base ${BASE})`);
  if (failed.length) { console.error("Failed:\n" + failed.join("\n")); process.exitCode = 1; }
} finally {
  stop();
}
