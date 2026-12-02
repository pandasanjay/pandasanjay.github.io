import test from 'node:test';
import assert from 'node:assert/strict';
import {
  byDateDesc,
  collectTags,
  excerpt,
  formatDate,
  formatMonth,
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
