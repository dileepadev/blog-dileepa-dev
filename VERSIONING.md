# Versioning

**Posts are not versioned. The scripts and workflows that publish them are.**

Up to `2.0.0` it was an Astro website, and it followed
[Semantic Versioning](https://semver.org/) like any other application in the platform. `2.0.0`
is the boundary at which it became the content source for `dileepa.dev/blog`.

What remains is content and a little tooling. Content is not versioned, because a blog post is not
a release. From `2.1.0`, a change to how posts are validated, synced or published is.

## The policy

- **Publishing a post is a pull request into `main`.** Not a tag, not a release, not a
  `CHANGELOG` entry.
- **A tooling change is a release.** `scripts/`, `schema/` and `.github/workflows/` follow Semantic
  Versioning. The version is the Git tag; there is no `package.json` to bump.
- **No version branches.** `feat/vX.Y.Z` belonged to the application. Content work is a
  short-lived branch off `main` — see [BRANCH_NAMING_GUIDELINES.md](BRANCH_NAMING_GUIDELINES.md).
- **`CHANGELOG.md` records the tooling.** It is not a log of posts — Git history is that, and it is
  better at it.
- **Correcting a published post is an ordinary commit.** If the correction is material, set
  `updatedDate` in the front matter so readers can see the post changed.

## The one thing that behaves like a breaking change

**Renaming a published file.** The file name is the slug and the slug is the URL, so a rename
breaks a live link and nothing in this repository will notice.

Never rename a published post. If a title genuinely has to change, change `title` in the front
matter and leave the file name alone.

## How the main site reads content

`dileepa-dev` resolves `main` to its latest commit when a build starts, and reads every post from
that commit. The build log names it. Reading the branch directly could mix two commits in one build.

Publishing is one step: merge the post into `main`. The sync workflow validates it, updates the
metadata in the API, then starts a site build.

> [!IMPORTANT]
> **Post metadata comes from the API, not from Git.** If the site is not rebuilt after a sync,
> `/blog` lists the post while `/blog/{slug}` returns 404. Setting `BLOG_CONTENT_REF` to a commit SHA
> in `dileepa-dev` holds the site at that commit, and has the same effect on newer posts.

See
[`dileepadev/docs/migration/versioning-policy.md`](https://github.com/dileepadev/dileepadev/blob/main/docs/migration/versioning-policy.md)
for how this fits the rest of the platform.

## Questions or Issues?

Open an issue: <https://github.com/dileepadev/blog-dileepa-dev/issues>
