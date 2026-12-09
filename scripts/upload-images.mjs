/**
 * upload-images.mjs
 *
 * Uploads the local images a post points at, through the API's POST /uploads,
 * and rewrites the post to use the Cloudinary URLs that come back.
 *
 * Drafting a post, its images sit in tmp/<slug>/ (ignored by Git) and the post
 * links them with relative paths, so the editor preview shows them. Only files under
 * tmp/ are uploaded, so a post can't send any other file on the machine. The
 * validator rejects those paths. This turns them into absolute URLs, which is
 * the only kind of image a post may hold. The repository never holds an image.
 *
 * Each image gets a deterministic public id, api-dileepa-dev/blogs/<slug>/<name>.
 * The API uploads a caller-supplied id with overwrite and CDN invalidation, so
 * running this again replaces the images rather than duplicating them.
 *
 * Credentials, first match wins:
 *   1. BLOG_SYNC_API_KEY in the environment, sent as x-api-key. POST /uploads
 *      accepts the pipeline key as well as an admin token.
 *   2. A saved sign-in from `login`. Only the refresh token is stored, in
 *      ~/.config/dileepa-dev/upload.json with mode 600; never the password.
 *      It lasts 30 days and is renewed on every run.
 *
 * The password is typed into `login` and nowhere else, by design: not in an
 * environment variable (every child process inherits those) and not in a file
 * (plain text any process of the user can read). Run `login` in your own
 * terminal, not through an agent or a tool that records its output.
 *
 * Environment variables:
 *   API_BASE_URL       — Base URL of the API. Default https://api.dileepa.dev. HTTPS only,
 *                        except localhost. A saved sign-in is only sent to the API that issued it.
 *   BLOG_SYNC_API_KEY  — Optional, for CI. It never expires, so keep it in GitHub
 *                        secrets, not on a workstation.
 *
 * Usage:
 *   node scripts/upload-images.mjs login        # once a month, in a terminal
 *   node scripts/upload-images.mjs posts/2026/12/2026-12-08-slug.md
 *   node scripts/upload-images.mjs posts/2026/12/2026-12-08-slug.md --dry-run
 *   node scripts/upload-images.mjs logout
 */

import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const DEFAULT_API = "https://api.dileepa.dev";

// With a public_id the API skips its own root folder, so the id carries it.
// This matches where every existing post image lives.
const PUBLIC_ID_ROOT = "api-dileepa-dev/blogs";

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};
const MAX_BYTES = 10 * 1024 * 1024; // the API's limit; checked here so a run fails before it starts

const CONFIG_DIR = join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "dileepa-dev");
const TOKEN_FILE = join(CONFIG_DIR, "upload.json");

// Same pattern as validate-posts.mjs, so both agree on what an image is.
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)/g;

// Draft images must live here. A post is text anyone can send in a pull request, so the
// script never uploads a file from elsewhere on the machine, even one with an image name.
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DRAFT_IMAGES = join(REPO_ROOT, "tmp");

/** The API's base URL. Credentials only travel over HTTPS, or to this machine. */
function apiBase(url) {
  const base = (url || DEFAULT_API).replace(/\/+$/, "");
  let parsed;
  try {
    parsed = new URL(base);
  } catch {
    throw new Error(`API_BASE_URL is not a URL: ${base}`);
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !(local && parsed.protocol === "http:")) {
    throw new Error(`Refusing to send credentials to ${base}. Use https, or http only for localhost.`);
  }
  return base;
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

async function call(base, path, init) {
  let response;
  try {
    response = await fetch(`${base}${path}`, init);
  } catch (error) {
    throw new Error(`${base} did not answer (${error.cause?.code || error.message}). Is the API running?`);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof body?.detail === "string" ? body.detail : null;
    const message = body?.error?.message || detail || `${response.status} ${response.statusText}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return body;
}

function saveToken(base, email, refreshToken) {
  mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  chmodSync(CONFIG_DIR, 0o700); // mkdirSync's mode only applies when it creates the folder
  // Write a fresh private file and swap it in, so the token never sits in a file others can read.
  const temp = `${TOKEN_FILE}.${process.pid}.tmp`;
  rmSync(temp, { force: true });
  writeFileSync(
    temp,
    JSON.stringify({ apiBaseUrl: base, email, refreshToken, savedAt: new Date().toISOString() }, null, 2) + "\n",
    { mode: 0o600, flag: "wx" },
  );
  renameSync(temp, TOKEN_FILE);
}

async function signIn(base, email, password) {
  const pair = await call(base, "/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  saveToken(base, email, pair.refresh_token);
  return pair;
}

/** Headers for POST /uploads, and the API they are good for. */
async function credentials() {
  if (process.env.BLOG_SYNC_API_KEY) {
    return { base: apiBase(process.env.API_BASE_URL), headers: { "x-api-key": process.env.BLOG_SYNC_API_KEY } };
  }
  if (!existsSync(TOKEN_FILE)) {
    throw new Error("Not signed in. Run `node scripts/upload-images.mjs login` in your own terminal first.");
  }
  const saved = JSON.parse(readFileSync(TOKEN_FILE, "utf8"));
  // The refresh token goes back only to the API that issued it.
  const base = apiBase(saved.apiBaseUrl);
  if (process.env.API_BASE_URL && apiBase(process.env.API_BASE_URL) !== base) {
    throw new Error(`The saved sign-in is for ${base}, not ${process.env.API_BASE_URL}. Run \`login\` for that API.`);
  }
  let pair;
  try {
    pair = await call(base, "/auth/refresh", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refresh_token: saved.refreshToken }),
    });
  } catch (error) {
    if (error.status === 401 || error.status === 422) {
      throw new Error(`The saved sign-in has expired (${error.message}). Run \`login\` again, in your own terminal.`);
    }
    throw error;
  }
  saveToken(base, saved.email, pair.refresh_token); // sliding: each run restarts the 30 days
  return { base, headers: { authorization: `Bearer ${pair.access_token}` } };
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function ask(question, { hidden = false } = {}) {
  const { stdin, stdout } = process;
  if (!hidden) {
    const rl = createInterface({ input: stdin, output: stdout });
    return new Promise((done) => rl.question(question, (answer) => (rl.close(), done(answer.trim()))));
  }
  if (!stdin.isTTY) {
    return Promise.reject(new Error("The password prompt needs a terminal. Run `login` in one."));
  }
  return new Promise((done) => {
    let value = "";
    const finish = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      done(value);
    };
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") return finish();
        if (ch === "\u0003") {
          stdin.setRawMode(false);
          stdout.write("\n");
          process.exit(130);
        }
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function login() {
  // Interactive only. This also means no agent or script can sign in on the person's behalf.
  if (!process.stdin.isTTY) {
    throw new Error("`login` asks for the password, so it needs a terminal. Run it in your own terminal.");
  }
  const base = apiBase(process.env.API_BASE_URL);
  console.log(`Signing in to ${base}. The password is sent to the API and not stored.`);
  const email = await ask("Email: ");
  const password = await ask("Password: ", { hidden: true });
  await signIn(base, email, password);
  console.log(`Signed in. Saved a refresh token to ${TOKEN_FILE} (mode 600). It lasts 30 days from the last run.`);
}

function logout() {
  rmSync(TOKEN_FILE, { force: true });
  console.log(`Removed ${TOKEN_FILE}.`);
}

async function upload(postArg, dryRun) {
  const postPath = resolve(postArg);
  if (!existsSync(postPath) || extname(postPath) !== ".md") {
    throw new Error(`${postArg} is not a post. Pass the path to a .md file under posts/.`);
  }
  const slug = basename(postPath, ".md");
  const text = readFileSync(postPath, "utf8");

  // Local targets, once each, in the order the post uses them.
  const targets = [...new Set([...text.matchAll(IMAGE)].map((m) => m[1]).filter((t) => !/^https?:\/\//.test(t)))];
  if (targets.length === 0) {
    console.log("Every image in this post is already a URL. Nothing to upload.");
    return 0;
  }

  // Check everything before uploading anything, and report every problem at once.
  const problems = [];
  const plan = targets.map((target) => {
    const file = resolve(dirname(postPath), decodeURI(target));
    const ext = extname(file).toLowerCase();
    const name = basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
    const real = existsSync(file) ? realpathSync(file) : null;
    if (!real) problems.push(`${target}: no such file (${relative(process.cwd(), file)}).`);
    else if (!real.startsWith(DRAFT_IMAGES + sep)) problems.push(`${target}: draft images must be under tmp/ in this repository.`);
    else if (!MIME[ext]) problems.push(`${target}: ${ext || "no extension"} is not one of ${Object.keys(MIME).join(" ")}.`);
    else if (readFileSync(real).length > MAX_BYTES) problems.push(`${target}: larger than the API's 10 MB limit.`);
    return { target, file: real ?? file, type: MIME[ext], publicId: `${PUBLIC_ID_ROOT}/${slug}/${name}` };
  });
  const ids = plan.map((p) => p.publicId);
  for (const id of new Set(ids)) {
    if (ids.filter((x) => x === id).length > 1) problems.push(`Two images would share the public id ${id}. Rename one.`);
  }
  if (problems.length) {
    console.error(`Nothing uploaded. ${problems.length} problem(s):\n  - ${problems.join("\n  - ")}`);
    return 1;
  }

  if (dryRun) {
    for (const p of plan) console.log(`would upload ${p.target}\n          as ${p.publicId}`);
    return 0;
  }

  const { base, headers } = await credentials();
  console.log(`Uploading ${plan.length} image(s) to ${base} ...`);
  const urls = new Map();
  let failed = 0;
  for (const p of plan) {
    const form = new FormData();
    form.append("file", new Blob([readFileSync(p.file)], { type: p.type }), basename(p.file));
    form.append("public_id", p.publicId);
    try {
      const result = await call(base, "/uploads", { method: "POST", headers, body: form });
      urls.set(p.target, result.url);
      console.log(`  ok    ${basename(p.file)}  ${Math.round((result.bytes ?? 0) / 1024)} KB\n        ${result.url}`);
    } catch (error) {
      failed++;
      console.error(`  FAIL  ${basename(p.file)}: ${error.message}`);
    }
  }

  // Rewrite whatever succeeded. A re-run uploads only what is still local.
  if (urls.size) {
    const updated = text.replace(IMAGE, (match, target) =>
      urls.has(target) ? match.replace(`(${target}`, () => `(${urls.get(target)}`) : match,
    );
    writeFileSync(postPath, updated);
    console.log(`Rewrote ${urls.size} image link(s) in ${relative(process.cwd(), postPath)}.`);
  }
  if (failed) {
    console.error(`${failed} upload(s) failed. Fix the cause and run this again; finished ones will not be redone.`);
    return 1;
  }
  return 0;
}

// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const [command] = args;
  if (command === "login") return login();
  if (command === "logout") return logout();
  if (!command || command.startsWith("-")) {
    console.error("Usage: node scripts/upload-images.mjs <post.md> [--dry-run] | login | logout");
    process.exit(2);
  }
  process.exitCode = await upload(command, args.includes("--dry-run"));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
