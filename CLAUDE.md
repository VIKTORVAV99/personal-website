# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

Bun workspaces monorepo for my personal website, deployed to Cloudflare Workers:
- **apps/frontend/** — SvelteKit 3 personal website (Svelte 5, Tailwind CSS v4, adapter-cloudflare)
- **apps/backend/** — Hono API worker proxying the GitHub API (authenticated via Secrets Store binding with `GITHUB_PORTFOLIO_TOKEN`)

## Commands

```bash
bun install                  # install all workspace deps (run from root)
bun run dev                  # start both frontend + backend dev servers
bun run dev:frontend         # start only frontend (Vite)
bun run dev:backend          # start only backend (Wrangler)
bun run build                # production build (frontend only)
bun run lint                 # oxlint across all apps
bun run format               # oxfmt across all apps
bun run format:check         # check formatting without writing
bun run test:unit            # bun test across all apps
bun run check:ci             # svelte-kit sync + svelte-check (strict)
```

Run a single test file: `cd apps/frontend && bun test src/components/timeline/nodes.test.ts`
Update snapshots: `cd apps/frontend && bun test --update-snapshots`

All root scripts use `bun --filter` to proxy into workspaces. You can also run workspace scripts directly: `cd apps/frontend && bun run build`.

## Architecture

### Frontend (apps/frontend/)

SvelteKit file-based routing with Svelte 5 runes (`$props()`, `$state()`, etc.).

**Prerendered by default (one runtime exception):** the root `+layout.ts` sets `prerender = true` (and `trailingSlash = "never"`), so routes are generated at build time and served as static assets — including the `sitemap.xml` endpoint. For these, load functions run at build time and query strings cannot drive routing or pagination. One route opts out with `prerender = false`: `src/routes/activity/+page.server.ts` is server-rendered per request so the GitHub activity log is in the HTML crawlers receive (SEO). Its load calls the backend directly over the `BACKEND` service binding via `fetchActivityServer` (a typed Hono RPC client whose transport is the binding, not a public URL; the binding comes from `env` in `cloudflare:workers`, declared in `src/cloudflare.d.ts`); the backend's 1-hour cache keeps the per-request cost off GitHub. Only a full page load awaits that call. On a client-side navigation (`event.isDataRequest`) the load returns the promise un-awaited, so SvelteKit streams it: the page shell and its prompt line render at once and the log fills in behind one `BrailleSpinner` per requested line. Streaming stays off the HTML path for two reasons: streamed data is rendered by JavaScript, so crawlers would get the spinners, and `hooks.server.ts` buffers every `text/html` response for its ETag anyway (streamed data responses are `text/sveltekit-data` and pass through it).

**Configuration:** there is no `svelte.config.js` — SvelteKit 3 takes its options (adapter, `version.name`, prerender settings) as arguments to the `sveltekit()` plugin in `vite.config.ts`. mdsvex is its own Vite plugin, listed before `sveltekit()`, and registers the `.md` extension itself. `tsconfig.json` extends the generated `$app/tsconfig`.

**Cloudflare build output:** adapter-cloudflare 9 builds the Worker with `@cloudflare/vite-plugin`. It sets the Worker entry and assets directory itself, so `wrangler.jsonc` must not set `main` (the build fails if it points at `.svelte-kit/cloudflare`) or `assets.directory`. The build writes `.svelte-kit/cloudflare/{client,worker}`, and `.wrangler/deploy/config.json` redirects `wrangler deploy` and `wrangler dev` to the generated `worker/wrangler.json`. Use `bun run preview` (`wrangler dev`) for a production-like check: it connects the `BACKEND` binding to a backend running under `wrangler dev`, while `vite preview` does not, so `/activity` shows its error state there.

**Path aliases** are Node subpath imports (the `imports` field in apps/frontend/package.json), not SvelteKit `alias`. Imports need an explicit extension (`#lib/config.ts`, `#components/Link.svelte`):
- `#components/*` → `./src/components/*`
- `#data/*` → `./src/data/*`
- `#images/*` → `./src/images/*`
- `#interfaces/*` → `./src/interfaces/*`
- `#lib/*` → `./src/lib/*`

Blog posts are globbed by root-relative path (`import.meta.glob("/src/blog_posts/*.md")`).

**Key directories:**
- `src/routes/` — Pages and endpoints (+page.svelte, +page.server.ts, +server.ts, +layout.svelte)
- `src/components/` — Reusable Svelte components. `Page.svelte` is the shared page column and title; blog posts and error pages have their own layouts
- `src/components/timeline/` — Git-graph style timeline; layout math lives in plain TS modules (nodes, lanes, overlap, leader lines, branch paths, trunk labels) with co-located tests that share the factories in `testFixtures.ts`. The HTML carries both the desktop and the phone layout and CSS (`max-sm:`) picks one, so the first render fits any screen before JavaScript runs
- `src/blog_posts/` — Markdown blog posts processed by mdsvex
- `src/data/metadata.ts` — Static content (timeline entries)
- `src/interfaces/` — TypeScript interfaces (ProjectConfig, TimelineEntry)
- `src/lib/seo/` — Structured data (JSON-LD) schemas, person/org data, and SEO component
- `src/lib/helpers/` — Utility functions (formatDate, paginationURLs)
- `src/lib/config.ts` — Site-wide constants (SITE_URL, fallback OG image)
- `src/fonts/` — Self-hosted variable font subsets (Inter, Monaspace Neon)
- `src/theme.css` — Tailwind v4 @theme color tokens, base element styles (headings, links, dividers) — no tailwind.config.js
- `src/app.css` — @font-face declarations and custom utilities (`page-width`, `page-gutters`, `glass-surface`)

**Styling:** Tailwind CSS v4 using @theme syntax in theme.css. Secondary text uses `text-muted` and highlights use `text-accent`. The site is dark-only: the colours are set once on `html` in theme.css, with no `.dark` class or `dark:` utilities. Keyboard focus is one shared `:focus-visible` accent ring in theme.css's base layer, so don't put `outline-none` on controls; a control that fills an `overflow-hidden` parent (timeline cards) or floats over page content (menu button, skip link) needs `focus-visible:-outline-offset-4`, so its ring isn't clipped or drawn over arbitrary colours. `scroll-pt-24` on `html` in theme.css keeps focused elements and link targets clear of the sticky header; raise it if the header gets taller.

**Images/fonts:** `@sveltejs/enhanced-img` and `vite-imagetools` handle image processing (e.g. the OG image is an SVG rasterized to webp at build time); the site's own `imagetools()` runs only in builds, because its dev handler would block the images from `enhancedImages()`; `fontaine` generates font fallback metrics.

**Blog:** Markdown files in `src/blog_posts/` with YAML frontmatter (title, date, last_updated, description, tags, optional slug, seo_title, image, image_alt). Compiled by mdsvex 1.x, which parses its own markdown flavour (PFM): `_x_` is italic, `*x*` is bold, `~x~` is subscript, and bare URLs don't autolink. Posts stay in CommonMark style that renders the same under PFM (`_x_`, `**x**`); oxfmt formats posts and enforces it by rewriting `*x*` to `_x_`. `src/lib/mdsvex/template.svelte` replaces `<a>` with `Link`, `<strong>` with `Strong.svelte`, which collapses PFM's nested strong from `**x**`, and `<table>` with `Table.svelte`, which wraps it in a scroll box so wide tables don't overflow the page on phones. The box is a Tab stop only while the table is wider than it. Code blocks use mdsvex's built-in twinkleplop highlighter with `@twinkleplop/theme-github/dark`, styled in `routes/blog/[slug]/blog.css`. Frontmatter dates are strings. Listing at `/blog`, posts at `/blog/[slug]`, tag pages at `/blog/tag/[tag]`. The slug is the lowercased filename with underscores turned into hyphens, unless frontmatter `slug` overrides it; legacy underscore URLs 301 via `apps/frontend/_redirects`.

**SEO:** Custom `SEO.svelte` component injects JSON-LD structured data, Open Graph tags, Twitter Card tags, canonical URLs, and robots meta into `<svelte:head>`. The schema.org factories and `toJsonLd` serializer come from the [structured-data-generators](https://github.com/VIKTORVAV99/structured-data-generators) package (extracted from this repo) and are imported directly; `src/lib/seo/index.ts` holds the `ROBOTS` policies, and `src/lib/seo/nodes.server.ts` the slim nodes that pages reference or extend (`SITE_OWNER_PERSON_REF`, `SITE_WEBSITE_REF`, `SITE_BLOG_REF`, `postRef`, and `postId` for a bare `@id`) and `pageBreadcrumbs`, which every page with breadcrumbs uses. Keep nodes out of `index.ts`: `SEO.svelte` imports it, so they would ship to the browser. Posts and tag pages are `isPartOf` the Blog (`/blog#blog`), which is `isPartOf` the WebSite; the full Blog node with its `blogPost` list is on the blog listing pages only. So the ItemList on a blog listing page refers to posts by `@id`, while on a tag page it carries their slim nodes. A BlogPosting gets an `image` only when the post's frontmatter has one; the site banner is just the `og:image` fallback. Bump `PROFILE_DATE_MODIFIED` in `person.ts` when the Person data changes: it feeds the ProfilePage `dateModified` and the sitemap `lastmod` for `/about` and `/history`. `sitemap.xml` is a prerendered endpoint; `robots.txt` is a static asset.

**Legacy routes:** `/projects/*` returns `410 Gone` (the projects section was removed; the route exists to signal link rot).

**Data is static** — timeline entries and blog posts are defined in source files, no database.

### Backend (apps/backend/)

Hono app on Cloudflare Workers, reachable only through the frontend's `BACKEND` service binding (`workers_dev: false` — no public URL). Frontend Previews bind `BACKEND` to this deployed production worker too (`previews.services` in the frontend's `wrangler.jsonc`): a Preview's service binding can't target another Worker's Preview, so a Preview shows real data but never runs a branch's backend changes — test those with `bun run dev`. Entry point src/index.ts keeps the app as one chained builder and exports `AppType` so the frontend gets a typed client via `hc<AppType>` from `hono/client`. Cache middleware applies to all routes (1-hour max-age; only 200s are cached, so upstream failures aren't) — except under `wrangler dev`, where the `DEV` flag from `.dev.vars` makes the worker skip its cache and send `no-store`, so local iteration always sees live data.

All activity data comes from a single GraphQL round trip per cache miss: a search for the user's merged PRs (`is:pr is:merged author:…` — the events feed was abandoned because its ~100-event window rarely holds 15 merges) plus windowed contribution counts. PRs in private repos are redacted to type + timestamp only, enforced in the shaper with a redact-by-default rule for repos not explicitly marked public. GraphQL requires a token — without one (e.g. local dev before provisioning a secret) the endpoint returns an empty log and null counts. `GITHUB_PORTFOLIO_TOKEN` must be a **classic** PAT with `repo` + `read:user` scopes: fine-grained PATs are bounded to one resource owner, so GitHub silently omits org-owned private activity — no fine-grained permission fixes this. GitHub API access lives in `src/github/` with three seams — adding a feature is additive:
- `client.ts` — shared `githubGraphql` (endpoint, required headers, auth, error mapping) and `getGithubToken` (reads the Secrets Store binding, falls back to unauthenticated in local dev)
- one pure shaper module per feature (e.g. `latestActivity.ts`) with co-located fixture tests — no fetch or Hono imports
- `routes.ts` — chained sub-app mounted at `/github` in index.ts via `.route()`, which preserves RPC types

The frontend consumes it through the typed client in `src/lib/api.ts`, which derives response DTO types from `AppType` via `InferResponseType` — the backend exports types and nothing else (`AppType` and `LogLimit`), because a value imported from it would pull the Hono app into the browser bundle. The page's prompt needs the log limit before any data arrives, so `api.ts` keeps its own `LOG_LIMIT = 15 satisfies LogLimit`: change the backend's `LOG_LIMIT` without it and `svelte-check` fails. The single `/github/activity` endpoint returns everything at once (`{ log, contributions }`); the sole consumer is the `/activity` page, whose server load calls `fetchActivityServer` over the `BACKEND` binding and renders the full git log (built on `ActivityLine.svelte` and `ContributionsSummary.svelte`) into the SSR HTML on a full page load, or streams it into the already-rendered page on a client-side navigation.

## Testing

Bun's built-in test runner. Tests are co-located with source files (`*.test.ts` next to the code they test); route-level tests live in `src/tests/` (e.g. sitemap). Snapshots live in `__snapshots__/*.snap`.

```typescript
import { describe, it, expect } from "bun:test";
```

## Tooling

- **Formatter:** oxfmt (`apps/frontend/.oxfmtrc.json`; formats `.svelte` files and `.md` posts too)
- **Linter:** oxlint (no config file, uses defaults, lints `src/` only)
- **No Prettier or ESLint** — uses Rust-based tooling exclusively
- **Bun version:** pinned by `packageManager` in the root `package.json`, which CI (`setup-bun`) and Cloudflare Workers Builds both read. Bump `engines.bun` and `@types/bun` with it. Bun doesn't enforce `engines`, and Dependabot always runs its own bundled Bun

## CI Pipeline (.github/workflows/CI.yaml)

Jobs run on push to main, PRs, and weekly schedule:
1. **oxfmt** — format check
2. **oxlint** — lint (depends on oxfmt)
3. **svelte-check** — type checking (depends on oxfmt)
4. **test** — unit tests (depends on oxfmt, syncs SvelteKit first)
5. **dedupe-dependencies** — fails if `bun.lock` has duplicate versions that can be merged; fix with `bun dedupe` (no dependencies)
6. **build** — production build + upload artifact (depends on oxlint, svelte-check, test, dedupe-dependencies)
7. **CodeQL** — security analysis (independent)

Deploy job exists but is commented out.
