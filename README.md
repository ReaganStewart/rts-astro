# RTS AI — Astro practice site

A local practice copy of the RTS AI homepage, rebuilt as an Astro static site, with a new **Writing** section for articles and think pieces. It is self-contained: nothing here deploys, and nothing touches ReaganStewart.com, DNS, or Webflow.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # local dev server, usually http://localhost:4321
npm run check      # pre-publish check on its own
npm run build      # builds dist/ without the check
npm run build:checked   # runs the check first, then builds dist/
npm run preview    # serves the built dist/ locally
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/layouts/BaseLayout.astro` | Shared header (with the Writing link), footer, Day/Night toggle, mobile menu, SEO meta, canonical URL, JSON-LD |
| `src/pages/index.astro` | Homepage, carried over from the round 5 static design, plus a small Recent writing strip |
| `src/pages/writing/index.astro` | Writing index: published pieces only |
| `src/pages/writing/[slug].astro` | Article page |
| `src/content/writing/` | One Markdown file per piece |
| `src/content.config.ts` | Schema for the writing collection |
| `src/pages/rss.xml.ts` | RSS feed at `/rss.xml` |
| `src/styles/site.css` | The v4 RTS AI styles from the round 5 site |
| `src/styles/writing.css` | Styles for the writing pages |
| `scripts/prepublish-check.mjs` | Deterministic pre-publish check |
| `public/fonts/`, `public/brand/` | Geist / Geist Mono and the RS mark (day and night) |

## Writing a piece

1. Draft and edit on your own, including your Grammarly pass.
2. Save the final Markdown as `src/content/writing/your-title.md` with this frontmatter:

```yaml
---
title: "Between 15 and 70 characters"
description: "Between 50 and 160 characters. This becomes the meta description and the summary on the index."
publishedDate: 2026-12-15
updatedDate: 2026-12-20        # optional
category: "Ownership"
status: "draft"                # "draft" or "published"
reviewed: false                # set true only after your own review
example: false                 # true shows an "Example article · Placeholder" label
coverImage: "/images/writing/your-title.png"   # optional, 16:9 cover art under public/
coverAlt: "Describe the cover image"        # required with coverImage, at least 15 characters
---
```

3. Start sections with `##`. The page layout already renders the title as the only `#` heading.
4. Give every image alt text: `![What the image shows](image.png)`.
5. When you have reviewed it, set `reviewed: true` and `status: "published"`, then run `npm run check`.

A piece appears on the site only when `status: "published"` **and** `reviewed: true`. Drafts stay out of the pages, the sitemap, and the RSS feed.

The two published pieces included here are **example placeholders** for the layout, labeled as such on the page. The draft file is a fixture that proves drafts are not built.

## What the pre-publish check blocks

For every `status: "published"` file, `npm run check` fails with the file and line number when:

- `reviewed` is not `true`
- `title` is missing or outside 15–70 characters
- `description` is missing or outside 50–160 characters
- the body has a raw `# ` heading
- heading levels are skipped (for example `##` straight to `####`)
- an image has no alt text
- a forbidden term appears: the standalone internal codename for And/Or (always write And/Or or And/Or Code), the retired acronym, or the retired brand-hierarchy label
- a common filler phrase appears, such as "In today's fast-paced", "delve", "game-changer", "revolutionize", "unlock the power", "tapestry", or "in conclusion"

Cover art: if `coverImage` is set, `coverAlt` must be present and at least 15 characters, and the image file must exist under `public/` (for example `public/images/writing/your-title.png`).

Inline diagrams can be written as plain HTML `<figure><svg>…</svg><figcaption>…</figcaption></figure>` inside the Markdown, using the site's CSS variables so they follow Day and Night.

These are style and structure checks, not an AI detector. Your own read of each piece is still the real review.

## Later: GitHub + Cloudflare Pages

When you decide to publish (not done here):

1. Push this folder to a GitHub repository.
2. In Cloudflare Pages, create a project from that repository with:
   - **Framework preset:** Astro
   - **Build command:** `npm run build:checked`
   - **Output directory:** `dist`
3. The project gets a free `*.pages.dev` preview address. Keep ReaganStewart.com on its current host until you have reviewed that preview and decide to switch.
