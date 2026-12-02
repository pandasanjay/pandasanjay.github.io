import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '..');

function scaffold(args: string[], dir: string) {
  execFileSync(process.execPath, ['scripts/new-content.mjs', ...args, '--dir', dir], {
    cwd: projectRoot,
  });
}

test('scaffolds a ready-to-publish note from a title by default', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'new-note-'));
  const file = path.join(dir, 'why-small-notes-work.md');
  try {
    scaffold(['note', 'Why small notes work'], dir);
    const body = readFileSync(file, 'utf8');
    assert.match(body, /^title: "Why small notes work"$/m);
    assert.match(body, /^date: \d{4}-\d{2}-\d{2}$/m);
    assert.doesNotMatch(body, /^draft: true$/m);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('scaffolds a blog post with --draft when requested', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'new-blog-'));
  const file = path.join(dir, 'calm-ai-workflows.md');
  try {
    scaffold(['blog', 'Calm AI workflows', '--draft'], dir);
    const body = readFileSync(file, 'utf8');
    assert.match(body, /^title: "Calm AI workflows"$/m);
    assert.match(body, /^draft: true$/m);
    assert.match(body, /^summary: ""$/m);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('refuses duplicate files and invalid kind', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'new-dup-'));
  try {
    scaffold(['note', 'Twice'], dir);
    assert.throws(() => scaffold(['note', 'Twice'], dir));
    assert.throws(() => scaffold(['invalid', 'Something'], dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
