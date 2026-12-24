# CLAUDE.md — Crawford-Young Portfolio

Inherits all rules from `~/code/CLAUDE.md`. Project-specific overrides and context below.

---

## Project Context

Personal portfolio site deployed on Vercel. No database, no auth, and no backend beyond one pilot health route. Static content with live GitHub API data fetched at build time via ISR.

**Live URL:** https://crawfordyoung.dev (or Vercel deployment URL)
**Deployment:** Vercel (migrated from GitHub Pages)

---

## Stack Overrides

| Concern         | This project                                 | Workspace default            |
| --------------- | -------------------------------------------- | ---------------------------- |
| UI components   | `@crawfordyoung/ui` (own component library)  | Custom Radix+CVA per project |
| Animation       | CSS keyframes + small canvas/pointer effects | Tailwind transitions only    |
| Database        | None                                         | Neon / MongoDB               |
| Auth            | None                                         | Auth.js v5                   |
| Forms           | None                                         | Server Actions + Zod         |
| Storybook       | Not used (consumer, not a library)           | Required                     |
| Rate limiting   | Not applicable                               | Upstash                      |
| Background jobs | Not applicable                               | Trigger.dev                  |
| Email           | Not applicable                               | Resend                       |

---

## Key Constraints

- **No DB, no auth, no server actions.** This is a display site — keep it that way.
- **Uses own component library** (`@crawfordyoung/ui`). Never copy-paste components in — update the library and consume the new version.
- **GitHub API data** fetched via RSC with ISR. Keep revalidation intervals in `src/server/queries/github.ts`. Do not fetch client-side.
- **Effects are intentional, their JavaScript is not.** Portfolio is a showcase, so the headline, aurora and glow stay, but they ship as CSS or a few lines in `src/components/effects/` (the count-up is the library's), not as an animation library: dropping `motion` cut 36 KB of client JS from the home page. Wrap every animation in a `prefers-reduced-motion` guard.
- **Lighthouse 100 in all categories** except Performance, which relaxes to 90+ on phones (95+ is the working target; take the median of five runs, a single run swings by several points).
- **`/api/go-health` is the only API route, and the only Go.** It pilots Next's experimental Go route handlers (`experimental.goRoutes`, `go.mod`, `src/app/api/go-health/route.go`) and returns no app data. `next dev` and `next build` need Go 1.24+ on `PATH`; CI installs it from `go.mod`. `compliance.spec.ts` checks the answer. Don't add more Go here.
- **No Storybook.** Components come from `@crawfordyoung/ui` which has its own Storybook. This repo has no stories.

---

## Component Library Consumption

`src/app/globals.css` maps `@crawfordyoung/ui` CSS variables → Tailwind v4 utilities via `@theme inline` — **any new library token needs a mapping line added there after a ui bump.** `tests/unit/theme-tokens.test.ts` enforces it: it reads every RGB colour token from the installed library's `styles.css` and fails on any without a `--color-<token>` line.

The fonts are Geist, set in the `@theme static` block of the same file from the faces `geist` loads in the root layout. `static` always writes the variables to `:root`, where the library's body styles read `--font-sans` directly. A self-reference (`--font-sans: var(--font-sans)`) fails silently to a system font, which is how the site ran for months; `navigation.spec.ts` checks the rendered font.

Until Geist arrives, text shows in `Geist Arial` or `Geist Roboto`: `@font-face` rules at the top of `globals.css` that scale the device's font to Geist's width on this site's own text, so lines break in the same places. `next/font`'s own stand-in is about 3% too wide here and moved the `/hobbies` cards by 0.13 CLS. `navigation.spec.ts` holds that page under 0.05 with the font delayed.

The same file also carries one consumer-side patch for a gap in the library, an upstream-fix candidate — remove it once a future `@crawfordyoung/ui` release ships the fix:

| Patch                                                              | Why it lives here                                                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `:root:not(.dark) .text-accent { color: rgb(var(--accent-text)) }` | Library light theme keeps `--accent` at emerald-500 (~2.5:1 on white) — fails WCAG AA as text. Buttons are unaffected: light theme pairs `bg-accent` with black `--accent-foreground` |

The hobbies page uses native `<details name>` rather than the library's Accordion (`src/components/hobbies/hobby-detail-list.tsx`): sixteen Radix items were a large part of the page's hydration cost on a phone. `disclosure-keys.tsx` adds the Accordion's arrow, Home and End keys. Judge a change to hydration with Lighthouse's `--throttling-method=devtools`; the default simulated throttling has pointed the wrong way here.

The `@media print` block there gives `.dark` the library's light colours, because browsers print without backgrounds: a dark token newly used for text needs its light value added to it (`tests/e2e/print.spec.ts` checks `/experience`).

---

## Adjusted Definition of Done

Workspace DoD applies with these exceptions:

- Storybook: **skip** — not applicable for a consumer app
- Error monitoring: **none for now** — Sentry was dropped ahead of the GCP move; monitoring is chosen with that migration
- Rate limiting: **skip** — the only endpoint, `/api/go-health`, returns a constant
- Lighthouse Performance: **90+** (not 100) on phones, where hydrating the shared shell costs most of the score

All other workspace DoD items remain required.

---

## Error Boundaries

- Root (`src/app/error.tsx`) and global (`src/app/global-error.tsx`) boundaries render `RouteErrorFallback` (`@crawfordyoung/ui` ≥0.24.0) with `homeHref="/"` — placement rule: root/global boundaries get the home link (no surviving shell nav); segment boundaries would not.
- They render the fallback only; nothing captures the error until GCP monitoring lands.
- `src/app/**` is excluded from the vitest coverage `include` allowlist — `tests/unit/root-error.test.tsx` and `tests/unit/global-error.test.tsx` are behavioral, not coverage-feeding.
- **Known tooling gap:** `postcss.config.mjs` uses the Next.js/Tailwind-v4 string-plugin form (`plugins: ['@tailwindcss/postcss']`), which Vite's own postcss loader (used by vitest) cannot resolve — any test that transitively imports a `.css` file fails with `Invalid PostCSS Plugin found`. `global-error.tsx` imports `@/app/globals.css` so design tokens resolve outside the app shell; its test mocks that import (`vi.mock('@/app/globals.css', () => ({}))`) to route around the gap. A real fix (postcss config format vitest can also load, or a vitest CSS alias) is unscoped housekeeping — not fixed here.

## Crawlability & AdSense (adsense-w1)

- **`src/lib/site-routes.ts` is the single source for `SITE_URL` and the sitemap route list.** `src/app/robots.ts` and `src/app/sitemap.ts` are thin wrappers over it, and `metadataBase` in the root layout is pinned to the same constant — **never to an env var.** A canonical origin is a published fact about this host; an env-derived one is correct locally and can be wrong in the deployed artifact, where no local gate reaches it (a sibling repo shipped a production `og:url` of `http://localhost:3000` this way). New pages get added to the route list, not hand-written into the sitemap.
- **The sitemap carries no `lastModified`.** The only date a build knows is the build's own, and stamping that on every page teaches crawlers to ignore the field.
- **No ad units ship in this repo.** `src/app/layout.tsx` carries the AdSense verification loader only; unit placement is a post-approval decision, and a unit on a page without substantive prose is the policy violation AdSense names explicitly.
- **Ad units go only on project (`/projects/<slug>`), writing (`/writing/<slug>`) and `/about` pages** — the pages with substantive prose. Never on `/`, `/projects`, `/writing`, `/hobbies`, `/experience`, `/contact` or `/privacy`: those are hubs, link lists or legal pages (the audit measured `/hobbies` ~190, `/writing` ~150, `/contact` ~60 words). The loader in the root layout is site-wide, so **Auto ads must stay off** (or exclude those pages in the AdSense dashboard) — the CSP no longer stops it.
- **The CSP must let AdSense through.** `src/lib/security-headers.ts` owns the header set (applied by `next.config.ts`, unit-tested, coverage-counted); its `ADSENSE_HOSTS` sit in `script-src`, `frame-src` and `connect-src` (`img-src` already allows `https:`). With no AdSense host in `script-src` the browser refuses `adsbygoogle.js` and no ad renders, while verification still passes on the meta tag — so a broken policy looks healthy in the AdSense dashboard. `compliance.spec.ts` asserts the served header. Any new third-party script or frame needs its host added there, or it fails silently the same way.
- **`metadataBase` alone advertises nothing — the `openGraph` block is what does it.** `metadataBase` only resolves RELATIVE URLs inside other metadata fields, so before the `openGraph` block landed this site served no `og:` tags and no canonical link at all, on a pinned `metadataBase`. That absence is invisible to any check hunting a WRONG origin, which is how it survived the whole W1 wave and its production sweep. Do not remove the block as redundant, and keep `url: '/'` relative so the origin has exactly one source. The block carries the share image: `src/app/opengraph-image.tsx` renders one 1200x630 PNG for the whole site, and every page names it through `SHARE_IMAGE` in `src/lib/page-metadata.ts`, because a page's own `openGraph` block replaces the layout's, image included.
- **AdSense verification does not rely on JS.** `metadata.other['google-adsense-account']` puts the verification tag in the served HTML. The `adsbygoogle` loader is `strategy="lazyOnload"`, so it appears only after the browser executes JS — fine for ad serving, a bad bet for a verification crawler. The publisher id in `other` is a literal on purpose: binding it to `NEXT_PUBLIC_ADSENSE_CLIENT` would let an unset Vercel var silently delete the snippet, which is exactly what happened to the loader (W1 issue #11).
- **`tests/e2e/compliance.spec.ts` runs against a configurable base URL** — `PORT` for local, `E2E_BASE_URL` for production. A fixed set of site-wide tests, two per sitemap route and one JSON-LD test per project and writing page: `ads.txt` (200, `text/plain`, publisher line byte-exact), `robots.txt` (200, carries `Sitemap:`), `sitemap.xml` (200, lists `/privacy`), the `/privacy` and `/contact` headings, `og:url === SITE_URL`, per-page canonical + `og:url` and per-page share image, `twitter:card` and description length for every `siteRoutes()` entry in the raw html, the share image and apple touch icon as PNGs of the right size, the home page's title, the JSON-LD block (home, `/about`, every project and writing page; built in `src/lib/structured-data.ts`, rendered by `JsonLd`), the verification meta tag asserted against the RAW response body (a rendered-DOM check would pass on the loader alone), the debug routes 404ing, a real 404 on an unknown path, and the served CSP allowing the AdSense hosts. **The `just check` e2e recipe passes no `PORT`**, and `reuseExistingServer: !CI` will silently drive whatever dev server already holds the port — run the e2e segment as `PORT=<own port> pnpm exec playwright test` whenever another session is live.
- **No Sentry debug routes.** `/sentry-example-page` and its API route were removed — crawlable, contentless, and deliberately error-throwing. Don't reintroduce them. The compliance spec still asserts they 404.

## Writing & MDX Conventions (adsense-w3)

- **Add-a-piece triple:** every piece of prose is (1) a registry entry in `src/data/writing.ts` (zod-validated; poems carry anchor slugs), (2) an `.mdx` file under `src/content/` (`writing/<slug>.mdx`, `projects/<slug>.mdx`, or `about.mdx`), and (3) an explicit `import()` line in the matching content map (`src/app/writing/content-map.ts` or `src/app/projects/[slug]/content-map.ts` — named export `projectContent`). Explicit imports are load-bearing: Turbopack cannot follow template-literal dynamic imports. Miss the registry or leave a stray file and the orphan-file check in `tests/unit/writing-content.test.ts` fails.
- **Projects have a section and a state:** `category` (`'web'` or `'games'`; apps and tools count as web) decides which section of `/projects` and the home page a project shows in, and `inProgress: true` adds the "In progress" badge. Section titles are `projectSections` in `src/data/projects.ts`. The home page shows the first four non-flagship projects of each section, so order in that file matters. A write-up's facts come from the project's own repo, and it says plainly what doesn't work yet; link a live address only after checking that it answers.
- **Project pictures:** `screenshot` on a registry entry shows on the project page, and on the home page for flagships. Use the live site signed out or sample data, never a real account, and say "sample data" in the caption. `width`/`height` are the file's real size; `tests/e2e/image-sizes.spec.ts` checks the shape and the `sizes` slot.
- **Word-count floors** live in `src/lib/writing-content.ts`: `COLLECTION_MIN_WORDS=400`, `STORY_MIN_WORDS=800`, `PROJECT_MIN_WORDS=300`, `ABOUT_MIN_WORDS=350`. They exist for AdSense's substantive-content bar — don't lower them to make a thin piece pass; write more.
- **Hub intros:** `/projects`, `/writing` and `/hobbies` each open with an editorial intro in `src/content/hubs/<hub>.mdx`, statically imported by the hub's `page.tsx` and rendered through `Prose` between the heading block and the card grid. The hub list is `HUB_INTROS` in `src/lib/writing-content.ts`, floor `HUB_INTRO_MIN_WORDS=120`; the unit test checks each intro compiles, meets the floor, is imported by its page, and that `src/content/hubs/` holds no orphans. Drafts may carry `[OWNER: question]` placeholders for facts the repo doesn't hold — `stripOwnerPlaceholders` keeps them out of the count, and they render verbatim, so the `owner placeholders` test in `tests/unit/writing-content.test.ts` fails CI while any remains in `src/content/**`; a draft PR carrying them stays red until the owner answers or cuts them. Every claim in an intro must trace to `src/content/**` or `src/data/`.
- **No MDX in vitest.** The unit tests compile RAW `.mdx` source via `@mdx-js/mdx`'s `compile()` — they never import an `.mdx` module, because vitest has no MDX plugin and an import would fail on syntax, not content. Rendering is e2e's job (`tests/e2e/writing.spec.ts`, `tests/e2e/hub-intros.spec.ts`). Page tests that render a page importing MDX mock that module (`vi.mock('@/content/hubs/<hub>.mdx', ...)`).
- **`src/content/` is prettier-ignored** (see `.prettierignore`): poem line/stanza breaks are content, and prettier's MDX parser is experimental — a format pass would rewrite meaning.
- **Per-page canonical unit:** every page exports `pageMetadata({ title, description, path, type })` from `src/lib/page-metadata.ts`, which builds the title, description, `alternates.canonical` and a full `openGraph` block with the share image (`type: 'article'` for pieces / `'website'` for hubs / `'profile'` for about). Don't hand-write an `openGraph` block: one without the image drops the link preview. The home page exports its canonical and `SITE_OPEN_GRAPH`, and takes its title and description from the root layout. It repeats the layout's `openGraph` because Next swaps the layout's image for its own link on an environment-dependent host (localhost in dev, the preview URL on Vercel). The canonical stays out of the layout so no page can inherit it. `metadataBase` alone emits nothing — the W1 rule above applies per page, not just at the root.
- **Turbopack dev-server MDX first-compile race:** concurrent first requests to MDX routes can 500 one of them ("Unexpected end of JSON input") — dev-only; prod prerenders all routes. Local playwright `retries: 1` absorbs it (a retried test runs alone); a failure that survives the retry is real. Same class as instrumenttuner's guide pages.

## Deployment

- Deployed automatically on push to `main` via Vercel
- `vercel.json` turns previews off, because all projects share one daily deploy cap: only `main` and `preview/<topic>` branches deploy. Push a commit to `preview/<topic>` when someone needs to open it
- No manual deploy steps needed
- Environment variables managed in Vercel dashboard (see `~/code/docs/Crawford-Young.github.io/` for context)

## CI / Testing

- Required CI workflow name for E2E: **"E2E Accessibility"** — this name is enforced as a branch protection rule; renaming it breaks the required check
- Playwright `webServer` uses `pnpm dev` (not `pnpm build && pnpm start`)
- **Axe sweep:** `tests/e2e/a11y.spec.ts` runs `@axe-core/playwright` (WCAG 2.1 A + AA tags) on every `siteRoutes()` entry in both themes (seeded via `localStorage.theme`, `html.dark` asserted) at 1280×900 and 390×844, under `reducedMotion: 'reduce'` so contrast is never sampled mid-fade — four tests per route, zero violations required, part of `just e2e` and so of the "E2E Accessibility" job. New pages join it by joining `siteRoutes()`. Run it alone with `PORT=<own port> pnpm exec playwright test tests/e2e/a11y.spec.ts`. Fix a violation in `src/`; `disableRules`/`exclude` only for third-party markup the repo doesn't own.
- **Large-text sweep:** `tests/e2e/text-zoom.spec.ts` doubles the root font size on every `siteRoutes()` entry and the 404 page at 390, 360 and 320 px and fails on any text that leaves the screen or its card (WCAG 1.4.4), and on any word split in a heading, list, link or button (addresses and package names may split). New pages use `px-page` for the side margin, not `px-6`: it stops growing on a phone. Text sizes stay in `rem`, never `px`; `--text-2xl` to `--text-4xl` and `--text-8xl` in `globals.css` cap at a share of the screen width so a heading's longest word, and the 404 page's digits, still fit.
- `just build` (CI's Build job) runs `scripts/check-bundle.mjs` after `next build`: it fails when framer-motion ships to the browser. `@crawfordyoung/ui` still peers on `framer-motion >=12` and some of its components import it, so using one of those would add ~137 KB with nothing else failing.
- After every push to a PR, run `gh pr checks <number> --watch` and wait for green before moving on

---

## Planning Docs

`~/code/docs/Crawford-Young.github.io/` — specs, plans, and ADRs for this project.

## Hosting (GCP move)

Production is still Vercel. `apphosting.yaml` prepares Firebase App Hosting (Cloud Run underneath): scale-to-zero, `GITHUB_TOKEN` from Secret Manager (runtime only, ISR fetches), `NEXT_PUBLIC_ADSENSE_CLIENT` at build time. `@vercel/analytics` and `@vercel/speed-insights` do nothing off Vercel; drop or replace them at cutover. `engines.node` is `>=22` (App Hosting's floor). The dev toolchain needs more: Node 22.22.1+ (lint-staged 17; @commitlint/cli 21 needs 22.12), or 24 / 26+ (vitest 5 skips 23 and 25). That floor is documented in the README, not encoded in `engines`, so don't raise `engines.node` to match it. Whether App Hosting can build the Go route is unconfirmed: check that, or remove the route, before the cutover.
