import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GISCUS_CONFIG,
  getGiscusTheme,
  isCommentsConfigured,
  shouldShowComments,
} from '../src/lib/comments.ts';

test('shouldShowComments displays on published posts unless opted out', () => {
  assert.equal(shouldShowComments({}), true);
  assert.equal(shouldShowComments({ draft: false, comments: true }), true);
  assert.equal(shouldShowComments({ draft: true }), false);
  assert.equal(shouldShowComments({ draft: false, comments: false }), false);
  assert.equal(shouldShowComments({ draft: true, comments: true }), false);
});

test('getGiscusTheme maps site theme to Giscus theme', () => {
  assert.equal(getGiscusTheme('dark'), 'transparent_dark');
  assert.equal(getGiscusTheme('light'), 'light');
});

test('isCommentsConfigured requires non-empty repo and category identifiers', () => {
  assert.equal(
    isCommentsConfigured({
      repo: 'pandasanjay/pandasanjay.github.io',
      repoId: 'R_123',
      category: 'Announcements',
      categoryId: '',
    }),
    false,
  );
  assert.equal(
    isCommentsConfigured({
      repo: 'pandasanjay/pandasanjay.github.io',
      repoId: '   ',
      category: 'Announcements',
      categoryId: 'DIC_123',
    }),
    false,
  );
  assert.equal(
    isCommentsConfigured({
      repo: GISCUS_CONFIG.repo,
      repoId: 'R_123',
      category: GISCUS_CONFIG.category,
      categoryId: 'DIC_123',
    }),
    true,
  );
});
