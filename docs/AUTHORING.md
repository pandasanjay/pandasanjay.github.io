# Authoring

Writing on this site is split into two low-friction layers so you never feel stuck waiting for a "complete" essay before hitting publish:

- **Notes (`src/content/notes/`)** — Short ideas, quick thoughts, TILs, and raw experience snippets. Two sentences is completely fine.
- **Blog (`src/content/blog/`)** — Full-read articles that bring connected ideas, notes, and hands-on lessons together.

## Quick commands

Create a short note (ready to publish immediately; pass `--draft` to keep dev-only):

```bash
npm run note -- "Pair LLD walkthroughs with real schema diffs"
```

Create a full blog post:

```bash
npm run blog -- "Building a customer-data platform while the team learned streaming" --draft
```

While `npm run dev` is running, drafts appear with a subtle `Local draft` badge and are automatically excluded from `npm run build` and `/rss.xml`.

## Frontmatter

### Notes (`src/content/notes/*.md`)

Only `title` is required:

```yaml
---
title: "A short thought or learning"
date: 2026-12-01
tags: [dataflow]
---
```

Optional fields:
- `draft: true` — Dev-only draft, excluded from production builds and RSS.
- `link: "https://..."` — If the note reacts to an external article or repo.
- `takeaway: "..."` — One-sentence Core Takeaway callout shown above the note body and used on cards.
- `aiPolished: true` — Labels the main body as AI-cleaned and structured from the author's thoughts.
- `rawNote: |` — Multi-line unedited raw human draft; enables the in-place **`AI-Polished` | `Original Raw`** lens switcher on the Note Details page.
- `relatedNotes: [slug]` — Optional companion note slugs; remaining Related Notes slots are filled automatically by shared tags.

#### Explore Further drawers (Fact Check & Solutions)

For AI-researched studies and solutions below the primary note body, use `<div class="explore-divider">Explore Further</div>` followed by `<details class="calm-drawer details-fact-check">` and `<details class="calm-drawer details-solution">` (with optional `.verdict-strip` and `.stat-row` cards inside Fact Check). Keep `<summary>` on a single line using `<span>` tags and leave blank lines around Markdown lists inside `<details>`.

### Blog (`src/content/blog/*.md`)

```yaml
---
title: "Full article title"
date: 2026-12-01
summary: "One sentence shown on cards, RSS, and link previews."
tags: [architecture, gcp]
relatedNotes: [pair-lld-walkthroughs-with-real-schema-diffs]
---
```

When `relatedNotes` lists note filenames (slugs without `.md`), the blog post renders a **Related short notes** box linking to those notes, and each note automatically shows an **Expanded in the blog** backlink.

## YouTube videos (`@sanjaypanda_`)

You do not need to update YouTube videos manually. At build time, `src/lib/youtube.ts` fetches the latest uploads and view counts from `@sanjaypanda_` via YouTube's public Atom RSS feed, falling back to `src/data/youtube-fallback.json` if offline.

## Content rules

- Never invent details, alternatives, outcomes or lessons.
- No client names, internal metrics, team sizes, stakeholder titles, contract terms, timelines or projected figures.
- Current-client work requires outside-work/IP clearance before publication.
- Be truthful about provenance: raw ideas come from real experience; whenever AI polishes prose or researches studies/solutions, mark it explicitly with `aiPolished`, `rawNote`, and `AI-Researched` drawers.
