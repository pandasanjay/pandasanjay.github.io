#!/usr/bin/env node
// Scaffolds a new note or blog post:
//   npm run note -- "Quick idea or thought"
//   npm run blog -- "Full article title"
// Optional flags:
//   --draft       Add `draft: true` (defaults to ready-to-publish)
//   --dir <path>  Write to a custom directory (used by tests)

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID_KINDS = new Set(['note', 'blog']);

function fail(message, hint = '') {
  console.error(`✗ ${message}`);
  if (hint) console.error(`  ${hint}`);
  process.exit(1);
}

export function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const args = process.argv.slice(2);
let isDraft = false;
let targetDir = null;
const positional = [];

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--draft') {
    isDraft = true;
  } else if (arg === '--dir') {
    const next = args[i + 1];
    if (!next) fail('missing path after --dir');
    targetDir = path.resolve(root, next);
    i += 1;
  } else {
    positional.push(arg);
  }
}

const [kind, ...titleParts] = positional;
const rawTitle = titleParts.join(' ').trim();

if (!kind || !rawTitle) {
  fail(
    'usage: node scripts/new-content.mjs <note|blog> "<Title>" [--draft]',
    'example: npm run note -- "Why small notes beat blank blogs"',
  );
}

if (!VALID_KINDS.has(kind)) {
  fail(`unknown kind "${kind}"`, 'use "note" or "blog"');
}

const slug = slugify(rawTitle);
if (!slug) {
  fail(`could not derive a valid slug from "${rawTitle}"`, 'include at least one letter or digit');
}

const folder = kind === 'note' ? 'notes' : 'blog';
const outDir = targetDir ?? path.join(root, 'src', 'content', folder);
const outPath = path.join(outDir, `${slug}.md`);

if (existsSync(outPath)) {
  fail(`${outPath} already exists`, 'pick a different title');
}

const today = new Date().toISOString().slice(0, 10);
const safeTitle = rawTitle.replace(/"/g, '\\"');
const draftLine = isDraft ? 'draft: true\n' : '';

const content =
  kind === 'note'
    ? `---
title: "${safeTitle}"
date: ${today}
${draftLine}tags: []
# takeaway: "One-sentence core insight shown at the top of the note."
# aiPolished: true
# rawNote: |
#   Paste your unedited rough draft here so readers can toggle between
#   the AI-Polished version and your Original Raw note.
# relatedNotes: []
---

<!-- Write a short thought, idea, or experience — two sentences is plenty. -->
`
    : `---
title: "${safeTitle}"
date: ${today}
${draftLine}summary: ""
tags: []
# relatedNotes: []
---

`;

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, content, 'utf8');

console.log(`✓ created ${path.relative(root, outPath)}`);
console.log(
  isDraft
    ? `  status: draft (visible in dev only; remove \`draft: true\` to publish)`
    : `  status: ready to publish on /${folder}/${slug}/`,
);
