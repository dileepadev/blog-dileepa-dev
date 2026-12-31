# blog-dileepa-dev

The blog content behind **[dileepa.dev/blog](https://dileepa.dev/blog)** — a directory of
Markdown posts and the script that indexes them.

This repository holds **words, not a website**. There is no build, no dependencies, and nothing
to deploy. The main site ([`dileepa-dev`](https://github.com/dileepadev/dileepa-dev)) reads these
files straight from Git at build time and renders them.

> [!NOTE]
> Until v2.0.0 this was a standalone Astro site at `blog.dileepa.dev`. That site is retired and
> its posts now live at `dileepa.dev/blog/{slug}` — the same path, a different host.

## Layout

| Path | What it is |
| --- | --- |
| `posts/<year>/<month>/` | The posts, as `.md`. **The file name is the slug.** |
| `schema/frontmatter.md` | The front-matter contract |
| `scripts/validate-posts.mjs` | Checks every post against that contract. No dependencies |
| `scripts/sync-blogs.mjs` | Pushes post metadata to the API. No dependencies |
| `.github/workflows/validate.yml` | Validates content on every pull request |
| `.github/workflows/sync.yml` | Validates, syncs and rebuilds the site when content changes on `main` |

The year and month directories are **grouping only**. They were never part of the URL and are
stripped when the file id becomes a slug.

## Writing a Post

Create a Markdown file at `posts/<year>/<month>/YYYY-MM-DD-your-slug.md`:

```md
---
title: "My post title"
description: "Short summary for the listing and social cards"
publishedDate: "2026-02-03"
updatedDate: "2026-02-03" # optional
tags: ["AI", "Cloud"]
series: "microsoft-foundry" # optional
seriesOrder: 3 # required if series is set
---

## Content

Write the post here, in plain Markdown.
```

Open a pull request into `main`. Validation runs on it; once it merges, the sync workflow
indexes the metadata and rebuilds `dileepa.dev`. That is the whole publishing process: the post is
live when the build finishes, usually within a few minutes. A direct commit to `main` does the same.

The full contract is in [`schema/frontmatter.md`](schema/frontmatter.md). Three things worth
knowing before you write one:

- **The file name is the slug, and the slug is the URL.** **Never rename a published file** —
  there is no way to notice the break from inside this repository.
- **There is no banner field.** Posts carry no image of their own. Anything a post shows is an
  ordinary Markdown image in the body pointing at a URL.
- **Posts are `.md`, not `.mdx`.** If a post needs a component, the renderer is missing a
  feature — add it to the main site rather than writing JSX into prose.

## Images

Images live on Cloudinary, not in this repository. While drafting, put them in `tmp/<slug>/`
(ignored by Git) and link them with relative paths so the preview shows them. Then upload them:

```bash
node scripts/upload-images.mjs login                      # once; lasts 30 days from the last use
node scripts/upload-images.mjs posts/2026/12/<slug>.md    # uploads, then rewrites the links
```

Each image becomes `api-dileepa-dev/blogs/<slug>/<file name>` on Cloudinary, so running it again
replaces the images instead of duplicating them. One image at a time also works through the
admin's media screen. Either way, the post ends up with an absolute URL:

```md
![The Foundry project overview](https://res.cloudinary.com/dileepadev/image/upload/blog/foundry-overview.png)
```

This removes a whole moving part: no image sync step, and no way for a post's images to fall out
of step with its words.

**The repository holds no image at all.** There is no `public/` directory and nothing here is
served over HTTP, so a root-relative path like `/images/foo.png` resolves to nothing.
`validate-posts.mjs` rejects one.

## How the Main Site Consumes This

```text
  posts/2026/08/my-post.md
            │
            │  push to main
            ▼
   sync workflow ──▶ POST /blogs/sync ──▶ api-dileepa-dev   (metadata index)
            │
            │  Vercel deploy hook
            ▼
   dileepa-dev build
     • post bodies ◀── GitHub API, latest commit on main
     • post list   ◀── api-dileepa-dev
     → /blog and /blog/{slug} as static pages
```

Three stores, each holding what it is good at: **Git** holds the words, **Cloudinary** holds the
images, **MongoDB** holds the index.

**The API stores metadata only.** The words stay in Git and are read from there. If post bodies
ever start appearing in the database, the source of truth has quietly moved.

**Publishing a post requires a rebuild of the main site.** The sync workflow starts it through a
Vercel deploy hook. For a blog that publishes a few times a month, that is the right cost.

Full detail:
[`dileepadev/docs/architecture/content-pipeline.md`](https://github.com/dileepadev/dileepadev/blob/main/docs/architecture/content-pipeline.md).

## Validating Content

`validate-posts.mjs` is this repository's only test. It checks every post against
[`schema/frontmatter.md`](schema/frontmatter.md): required fields and their types, retired fields,
unknown fields, the `YYYY-MM-DD-slug.md` file name, the date in that name against
`publishedDate`, the `posts/<year>/<month>/` grouping, duplicate slugs, and images that are not
absolute URLs.

```bash
node scripts/validate-posts.mjs
```

It imports only `node:` built-ins, so there is nothing to install.
[`validate.yml`](.github/workflows/validate.yml) runs it on every pull request that touches
content — a malformed post fails here, where you can see it, rather than in the main site's
build where it looks like a site bug.

## Running the Sync by Hand

The script imports only `node:` built-ins, so there is nothing to install:

```bash
API_BASE_URL=http://localhost:8000 node scripts/sync-blogs.mjs --dry-run
```

Drop `--dry-run` to actually write. The API upserts by slug, so new posts are created and
existing ones updated — running it twice is harmless.

> **Setup:** three GitHub repository secrets:
>
> - `API_BASE_URL` — Base URL of the API (e.g. `https://api.dileepa.dev`)
> - `BLOG_SYNC_API_KEY` — must match the `BLOG_SYNC_API_KEY` in the API's environment
> - `VERCEL_DEPLOY_HOOK_URL` — a deploy hook for the `main` branch of the `dileepa-dev` project,
>   from Settings → Git → Deploy Hooks in Vercel. Without it the sync still runs, and the workflow
>   warns that the site was not rebuilt

## Contributing

Open an issue or a pull request. Follow [CONTRIBUTING.md](CONTRIBUTING.md) and the branch and
commit naming guidelines.

## License

MIT. See [LICENSE](LICENSE).

## Contact

- Website: <https://dileepa.dev>
- Email: <contact@dileepa.dev>
