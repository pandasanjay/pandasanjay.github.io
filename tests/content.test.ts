import test from 'node:test';
import assert from 'node:assert/strict';
import {
  byDateDesc,
  collectTags,
  excerpt,
  formatDate,
  formatMonth,
  getNoteProvenance,
  getRelatedNotes,
  readingTime,
  shouldShowToc,
} from '../src/lib/content.ts';

test('excerpt uses body paragraphs, not headings or comments', () => {
  const body = '## Challenge\n\n<!-- hint -->\n\nA real first sentence. A useful second sentence.\n\n## What I tried\n\nMore detail.';
  assert.equal(excerpt(body), 'A real first sentence. A useful second sentence. More detail.');
});

test('excerpt preserves opening paragraph immediately after an HTML comment', () => {
  const body = '<!-- scaffold hint -->\nOpening line right below comment.\n\n<details>\n<summary>Extra</summary>\nHidden details.\n</details>';
  assert.equal(excerpt(body), 'Opening line right below comment.');
});

test('excerpt truncates on a word boundary', () => {
  assert.equal(excerpt('one two three four', 11), 'one two…');
});

test('dates are deterministic and UTC and handle undefined', () => {
  assert.equal(formatDate(new Date('2026-11-29T23:00:00Z')), '29 Nov 2026');
  assert.equal(formatMonth(new Date('2026-11-29T23:00:00Z')), 'Nov 2026');
  assert.equal(formatDate(undefined), '');
  assert.equal(formatMonth(undefined), '');
});

test('readingTime returns minimum 1 min read and scales with word count', () => {
  assert.equal(readingTime('Short note.'), '1 min read');
  const longBody = Array.from({ length: 420 }, () => 'word').join(' ');
  assert.equal(readingTime(longBody), '2 min read');
});

test('TOC appears only for longer posts with at least four H2 sections', () => {
  assert.equal(shouldShowToc([{ depth: 2 }, { depth: 2 }, { depth: 2 }]), false);
  assert.equal(shouldShowToc([{ depth: 2 }, { depth: 2 }, { depth: 2 }, { depth: 2 }]), true);
});

test('byDateDesc sorts newest first and puts undated items last', () => {
  const items = [
    { id: 'undated', data: {} },
    { id: 'older', data: { date: new Date('2026-01-01') } },
    { id: 'newer', data: { date: new Date('2026-11-01') } },
  ];
  const sorted = [...items].sort(byDateDesc);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['newer', 'older', 'undated'],
  );
});

test('collectTags normalizes and counts tags cleanly', () => {
  const tags = collectTags([
    { id: 'a', data: { tags: ['Dataflow', 'gcp'] } },
    { id: 'b', data: { tags: ['dataflow'] } },
  ]);
  assert.deepEqual(tags, [
    { tag: 'dataflow', count: 2 },
    { tag: 'gcp', count: 1 },
  ]);
});

test('excerpt strips multi-paragraph details blocks and explore dividers completely', () => {
  const body = [
    'Opening polished paragraph.',
    '',
    '<div class="explore-divider">Explore Further</div>',
    '',
    '<details class="calm-drawer details-fact-check">',
    '<summary>Does the data back this up?</summary>',
    '',
    'First hidden paragraph inside details.',
    '',
    'Second hidden paragraph inside details.',
    '</details>',
  ].join('\n');
  assert.equal(excerpt(body), 'Opening polished paragraph.');
});

test('readingTime ignores collapsed details appendices', () => {
  const appendix = Array.from({ length: 600 }, () => 'study').join(' ');
  const body = `Short primary note.\n\n<details class="calm-drawer">\n<summary>Research</summary>\n\n${appendix}\n</details>`;
  assert.equal(readingTime(body), '1 min read');
});

test('getNoteProvenance detects full, partial AI, and pure human notes accurately', () => {
  const full = getNoteProvenance({
    id: 'full',
    data: { aiPolished: true, rawNote: 'raw human draft' },
    body: '<details class="calm-drawer details-fact-check"><summary>Check</summary></details><details class="calm-drawer details-solution"><summary>Fix</summary></details>',
  });
  assert.deepEqual(full, {
    hasRaw: true,
    isAiPolished: true,
    hasFactCheck: true,
    hasSolutions: true,
    hasAnyAi: true,
    isPureHuman: false,
  });

  const existing = getNoteProvenance({
    id: 'existing',
    data: { aiPolished: true },
    body: '<details class="calm-drawer details-fact-check"><summary>Check</summary></details>',
  });
  assert.equal(existing.hasRaw, false);
  assert.equal(existing.isAiPolished, true);
  assert.equal(existing.hasFactCheck, true);
  assert.equal(existing.hasSolutions, false);
  assert.equal(existing.isPureHuman, false);

  const human = getNoteProvenance({
    id: 'human',
    data: {},
    body: 'Pure human note.',
  });
  assert.equal(human.hasAnyAi, false);
  assert.equal(human.isPureHuman, true);
});

test('getRelatedNotes honors explicit links first, then ranks by shared tags and recency', () => {
  const notes = [
    { id: 'current', data: { date: new Date('2026-12-04'), tags: ['ai-sdlc', 'code-review'], relatedNotes: ['pinned'] } },
    { id: 'pinned', data: { date: new Date('2026-11-01'), tags: ['other'] } },
    { id: 'best-tag', data: { date: new Date('2026-12-01'), tags: ['ai-sdlc', 'code-review'] } },
    { id: 'one-tag', data: { date: new Date('2026-12-03'), tags: ['ai-sdlc'] } },
  ];
  const related = getRelatedNotes(notes[0], notes, 2);
  assert.deepEqual(related.map((n) => n.id), ['pinned', 'best-tag']);
});
