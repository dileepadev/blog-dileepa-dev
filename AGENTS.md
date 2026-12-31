# AGENTS.md

Canonical instructions for AI coding agents working in this repository.

> This file is the **single source of truth**. `CLAUDE.md` and
> `.github/copilot-instructions.md` intentionally contain only tool-specific notes and point
> back here. Add shared rules **here only** — duplicating them causes drift and contradictory
> guidance.

## What this is

`blog-dileepa-dev` is a **content-source repository**: 18 Markdown posts, a front-matter
contract, and three dependency-free scripts — one that validates the posts, one that indexes them
into the API, and one that uploads a draft's images. It is not an application. There is no build, no dependency tree, and nothing
deployed from here.

The posts are rendered by [`dileepa-dev`](https://github.com/dileepadev/dileepa-dev), which reads
them straight from Git at build time and serves them at `dileepa.dev/blog/{slug}`.

Until v2.0.0 this was a standalone Astro site at `blog.dileepa.dev`. **That site is gone** — the
application was deleted, its GitHub Pages deployment was disabled, and the host was retired
rather than redirected, because the links pointing at it were updated at the source. `v2.0.0` marks
the boundary where this stopped being an application. Later versions cover the scripts and
workflows only, never the posts.

`main` is the canonical branch for content, and publishing a post is a pull request — not a
release.

[TODO.md](TODO.md) holds this repo's slice. Issue **#3** holds the full scope. The
cross-repository roadmap lives in `dileepadev/TODO.md`.

## Layout

| Path | What it is |
| --- | --- |
| `posts/<year>/<month>/` | 18 `.md` posts, named `YYYY-MM-DD-slug.md`. **The file name is the slug** |
| `schema/frontmatter.md` | The front-matter contract |
| `scripts/validate-posts.mjs` | Checks every post against that contract. Dependency-free |
| `scripts/sync-blogs.mjs` | Metadata sync to `POST /blogs/sync`. Dependency-free and idempotent |
| `scripts/upload-images.mjs` | Uploads a draft's local images through `POST /uploads` and rewrites the links. Dependency-free and idempotent |
| `.github/workflows/validate.yml` | Runs the validator on every pull request |
| `.github/workflows/sync.yml` | Validates, syncs, then rebuilds `dileepa.dev` on content changes to `main` |

There is no `public/`, no `src/`, and no build output. **Every tracked file is words, the contract
they follow, or the three scripts that read them.** If something else appears here, ask what reads
it.

The year and month directories are grouping only; they are stripped when the id becomes a slug.

> [!NOTE]
> **Do not reintroduce a build system.** No `package.json`, no bundler, no framework. If
> something here needs a dependency, question the something. All three scripts import only
> `node:` built-ins and should stay that way.

## Front matter

| Field | Type | Required |
| --- | --- | --- |
| `title` | string | yes |
| `description` | string | yes |
| `publishedDate` | date (ISO `YYYY-MM-DD`) | yes |
| `updatedDate` | date | no |
| `tags` | string[] | defaults to `[]` |
| `draft` | boolean | defaults to `false` |
| `series` | string | no |
| `seriesOrder` | number | no |

**Field names are load-bearing.** The main site and the API both key off them. Renaming one
breaks rendering in one repo and data in another. The full contract, with the file layout and the
reasoning, is in [`schema/frontmatter.md`](schema/frontmatter.md).

**There is no `banner`.** Posts carry no image of their own; anything a post shows is an ordinary
Markdown image in the body pointing at a URL. The API keeps a `banner` field on its model — the
shape is unchanged — and it is deliberately never written.

`src/content.config.ts` used to enforce this contract at Astro build time and went with the app.
[`scripts/validate-posts.mjs`](scripts/validate-posts.mjs) replaces it, and
`.github/workflows/validate.yml` runs it on every pull request that touches content.

## Toolchain

None. Node 20+ for the three scripts, all of which import only `node:` built-ins:

```bash
node scripts/validate-posts.mjs
node scripts/upload-images.mjs posts/2026/12/2026-12-08-slug.md --dry-run
API_BASE_URL=http://localhost:8000 node scripts/sync-blogs.mjs --dry-run
```

There is nothing to install.

## Writing a post

- `posts/<year>/<month>/YYYY-MM-DD-slug.md`. **The file name is the URL**; the year and
  month directories are grouping only.
- Front matter per the table above; `publishedDate` as an ISO date string.
- **No banner.** Embed an image with ordinary Markdown, pointing at a Cloudinary URL.
- **Images while drafting:** put them in `tmp/<slug>/` (ignored by Git) and link them with relative
  paths, so the editor preview shows them. `node scripts/upload-images.mjs <post>` uploads them
  and swaps in the URLs. Until then the validator fails the post, which is the point: a post with
  local images cannot be merged. Sign in once with `node scripts/upload-images.mjs login`, in a
  terminal — only the person can type the password; an agent runs the upload afterwards.
- Plain Markdown, not MDX. If a post needs a component, the renderer is missing a feature — add
  it to `dileepa-dev` rather than writing JSX into prose.
- Voice follows the brand guide §4 — plain, specific, unhurried. Explain rather than announce.
  Banned without exception: *passionate about, leveraging, cutting-edge, revolutionize,
  game-changing, unlock, seamless, AI enthusiast, thought leader, journey, humbled to announce,
  10x.*
- Sentence case in titles and headings.

## Coding standards

There is barely any code here, and it should stay that way. What exists:

- `scripts/sync-blogs.mjs` — keep it dependency-free and idempotent.
- `scripts/upload-images.mjs` — the same. Idempotence comes from the public id,
  `api-dileepa-dev/blogs/<slug>/<file name>`: the API overwrites a caller-supplied id, so a re-run
  replaces images rather than duplicating them. Changing that scheme orphans every uploaded image.
- `scripts/validate-posts.mjs` — the same, and it must report every fault in one run rather than
  stopping at the first, or fixing a batch of posts becomes a sequence of CI round trips.

Both parse front matter with the same deliberate subset of YAML: scalars, booleans, numbers and
inline arrays. If a post ever needs nested structure, take a real YAML dependency **in both**
rather than growing two half-parsers apart.

## Testing

- `node scripts/validate-posts.mjs` is the only check. It covers all 18 posts and must stay
  green on `main`.
- Rendering is verified in `dileepa-dev`, not here. There is nothing to render in this repo.

## Docs

- `README.md` is a content workflow guide. It does not describe a website.
- `CHANGELOG.md` logs the scripts and workflows, not the posts — Git history is the log of posts.
- `VERSIONING.md` is the policy: tooling is versioned, content is not.
- `BRANCH_NAMING_GUIDELINES.md` and `PULL_REQUEST_GUIDELINES.md` describe a content workflow.
  Keep them that way — the branch types an application needs do not apply here.

## Git workflow

- Branches: [BRANCH_NAMING_GUIDELINES.md](BRANCH_NAMING_GUIDELINES.md). **`main` is the canonical
  branch and the only long-lived one.** There is no `dev`. Content work is a short-lived
  `content/x` branch off `main`, merged back by pull request.
- Commits: [COMMIT_MESSAGE_GUIDELINES.md](COMMIT_MESSAGE_GUIDELINES.md) — if the work traces to
  a GitHub issue, reference it (`fixes #12`, `refs #12`); don't invent an issue number if none
  was given. v2.0.0 work traces to `refs #3`.
- PRs: [PULL_REQUEST_GUIDELINES.md](PULL_REQUEST_GUIDELINES.md)
- **No release tags and no version branches for content.** Do not open a `feat/vX.Y.Z` branch for a
  blog post. A tag marks a change to the scripts or workflows.

## Secrets

- Three repository secrets drive the publishing workflow: `API_BASE_URL`, `BLOG_SYNC_API_KEY` and
  `VERCEL_DEPLOY_HOOK_URL`. Anyone with the hook URL can start a build, so treat it as a credential.
- `BLOG_SYNC_API_KEY` must match the API's value. It is a write credential — never echo it in a
  workflow log, never commit it.
- This repository holds **no Cloudinary credentials**. Image uploads go through the API's
  `POST /uploads`, via `scripts/upload-images.mjs`, using a saved sign-in: a refresh token in
  `~/.config/dileepa-dev/upload.json` (mode 600), outside the repository.
  - **The person runs `login` in their own terminal.** The password is typed there and stored
    nowhere — not in an environment variable, not in a file. Do not add a way to store it.
  - **Agents never read, print or copy `upload.json`.** Run the upload; let the script use it.
    If it reports "Not signed in" or "expired", ask the person to run `login`.
  - `BLOG_SYNC_API_KEY` also works, but it never expires: keep it in GitHub secrets, not on a
    workstation.
  - The script uploads only files whose real path is under `tmp/`, so a post sent in a pull
    request can't make it upload anything else on the machine. It sends credentials only over
    HTTPS (plain HTTP only to localhost), and a saved sign-in only to the API that issued it.
    Keep those checks.

## Gotchas

- **Never change a slug.** All 18 filenames are published URLs at `dileepa.dev/blog/{slug}`.
  Renaming one breaks a live link and there is no way to notice from inside this repo. If a
  title has to change, change `title` and leave the file name alone.
- **Two slug redirects now live in `dileepa-dev`**, and neither can be served from here:
  `2026-08-06-zero-to-agent-microsoft-foundry-series-kickoff` →
  `2026-08-06-part-1-kicking-off-the-series` (used to sit in the deleted `astro.config.mjs`), and
  `2026-02-11-welcome` → `2026-02-10-welcome`. Do not try to reimplement them here.
- **A rename already slipped through once.** The v2.0.0 content move renamed
  `2026-02-11-welcome` to `2026-02-10-welcome` and nothing noticed until the sync script's output
  was read against the published URL list. That is the whole hazard in one example: the rename
  looked like a date correction and cost a permanent redirect rule. **Renaming a published file
  is never a local change.**
- **The repository holds no image a post depends on.** Every image in every post is an absolute
  Cloudinary URL. Keep it that way: `scripts/upload-images.mjs` uploads through `POST /uploads`
  and writes the URL back. The
  three screenshots that used to live in `public/` are the reason this rule is stated twice —
  they were root-relative, the Astro app served them, and deleting that app broke them until they
  were moved. `public/` is now gone entirely, and the validator rejects a root-relative path.
- **A post is live only after a site build.** Each `dileepa-dev` build resolves `main` to one commit
  and reads every post from it. The sync workflow starts that build. If a post is listed but its
  page returns 404, check the workflow's last step and the build it started.
- **A ref that predates the content move reads as an empty blog.** Post *metadata* comes from the
  API, so `/blog` goes on listing every post while every post page 404s. `dileepa-dev`'s
  `lib/content.ts` now fails the build on an empty post set rather than shipping that. If you
  ever see the index full and the posts missing, the ref is the first thing to check.
- **The API stores metadata only.** If post bodies start appearing in the database, the source of
  truth has quietly moved and something is wrong.
