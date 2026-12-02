# sanjaypanda.com — rebuild

A personal engineering workbench built with Astro 7 (static output) around
low-friction upkeep:

- **Notes** (`src/content/notes/`) — short ideas, quick thoughts, TILs, and experience snippets.
- **Blog** (`src/content/blog/`) — full-read articles combining related notes and deeper lessons.
- **Videos** (`@sanjaypanda_`) — automatically synced from YouTube's public RSS feed at build time with view counts and an offline fallback snapshot.

## Local setup

```bash
cd ~/Workspace/sanjaypanda-rebuild
nvm use            # .nvmrc pins Node 24
npm install
npm run dev        # http://localhost:4321
npm run check
npm run build      # static output in dist/
npm run preview
npm run test       # unit tests
npm run test:acceptance  # route checks against the dev server
```

## Adding content

Create a quick note (ready to publish by default; pass `--draft` to keep it dev-only):

```bash
npm run note -- "What I learned about Beam watermarks"
```

Create a full blog post:

```bash
npm run blog -- "Designing calm human-in-the-loop workflows"
```

Full guide: [`docs/AUTHORING.md`](docs/AUTHORING.md).

## Where things live

| Path | Purpose |
|---|---|
| `src/pages/index.astro` | Homepage Bento Workbench (intro, featured video, focus, blog, notes, YouTube) |
| `src/pages/notes/` | Notes archive + note detail pages |
| `src/pages/blog/` | Full-read blog archive + article pages |
| `src/pages/videos.astro` | Synced YouTube channel showcase (`@sanjaypanda_`) |
| `src/pages/404.astro` | Custom 404 page for GitHub Pages |
| `src/pages/rss.xml.js` | Combined RSS feed for Blog posts and Notes |
| `src/content/notes/*.md` | Short notes (only `title` required) |
| `src/content/blog/*.md` | Full-read blog posts |
| `src/lib/youtube.ts` | Build-time YouTube Atom feed parser + view formatter |
| `src/data/youtube-fallback.json` | Offline fallback snapshot for YouTube videos |
| `scripts/new-content.mjs` | Zero-friction note/blog scaffolder |
| `src/styles/tokens.css` | Option B dark-first + light-mode design tokens |

## Content rules

- No self-applied job title and no recruiter-facing scope labels.
- Never invent details, alternatives, outcomes or lessons.
- No client names, internal metrics, team sizes, stakeholder titles, contract terms, timelines or projected figures.
- Current-client work requires outside-work/IP clearance before publication.
- Human writing only; AI may help with questions, critique and proofreading.

## Deployment

Automatically deployed to GitHub Pages (`https://sanjaypanda.com`) via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) using GitHub Actions workflow deployment (`actions/deploy-pages`) on every push to `main`, on a weekly Monday schedule (to refresh YouTube view counts), and on manual dispatch.
