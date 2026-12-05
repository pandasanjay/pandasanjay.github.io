import assert from 'node:assert/strict';
import { GISCUS_CONFIG, isCommentsConfigured } from '../src/lib/comments.ts';

// Acceptance checks against the dev server (`npm run dev`).
// Run with `npm run test:acceptance`.

const base = process.env.ACCEPTANCE_BASE_URL ?? 'http://localhost:4321';

const get = async (path) => {
  const res = await fetch(`${base}${path}`, { redirect: 'manual' });
  return { status: res.status, headers: res.headers, body: await res.text() };
};

const checks = [];
const check = (name, condition) => {
  checks.push({ name, pass: Boolean(condition) });
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}`);
};

const home = await get('/');
const notes = await get('/notes/');
const noteDetail = await get('/notes/ai-sdlc-code-review-is-a-bottleneck/');
const blog = await get('/blog/');
const videos = await get('/videos/');
const rss = await get('/rss.xml');
const missing = await get('/does-not-exist-check/');
const aboutRemoved = await get('/about/');

const all = home.body + notes.body + noteDetail.body + blog.body + videos.body;

check('homepage renders 200', home.status === 200);
check('homepage has Sanjay Panda intro', home.body.includes("Hi, I'm Sanjay Panda"));
check('homepage renders Bento grid sections', home.body.includes('bento-row-top') && home.body.includes('bento-row-focus'));
check('homepage renders featured YouTube video with views', home.body.includes('Featured on YouTube') && home.body.includes('views'));
check('homepage renders latest YouTube strip', home.body.includes('Latest from YouTube'));
check('homepage hides Read the blog CTA when no blog posts exist', !home.body.includes('Read the blog'));
check('navigation omits About link', !home.body.includes('href="/about/"'));
check('about route returns 404 while removed', aboutRemoved.status === 404);
check('notes page renders 200 and lists published notes', notes.status === 200 && notes.body.includes('AI SDLC - Code Review Is a Bottleneck'));
check('note detail renders prose and full opening paragraph', noteDetail.status === 200 && noteDetail.body.includes('class="prose"') && noteDetail.body.includes("AI speeds up writing code"));
check(
  'note detail renders Core Takeaway, AI-Polished provenance, and Explore Further drawers',
  noteDetail.body.includes('class="tldr-box"') &&
    noteDetail.body.includes('AI-Polished') &&
    noteDetail.body.includes('details-fact-check') &&
    noteDetail.body.includes('details-solution') &&
    noteDetail.body.includes('AI-Researched'),
);
check(
  'note detail renders Related Notes section below the note',
  noteDetail.body.includes('class="related-notes-card"') &&
    noteDetail.body.includes('Related Notes'),
);
check(
  'notes index renders conditional provenance pills',
  notes.body.includes('class="note-prov-row"') &&
    notes.body.includes('AI-Polished'),
);
if (isCommentsConfigured(GISCUS_CONFIG)) {
  check('note detail renders comments section when configured', noteDetail.body.includes('class="comments-card"') && noteDetail.body.includes('data-giscus-container'));
} else {
  check('note detail omits empty comments card until Giscus IDs are configured', !noteDetail.body.includes('class="comments-card"'));
}
check('blog page renders 200', blog.status === 200);
check('videos page renders 200 with YouTube views and decoded titles', videos.status === 200 && videos.body.includes('views') && !videos.body.includes('&amp;amp;'));
check('rss feed renders 200 with opening paragraph excerpt', rss.status === 200 && rss.body.includes('AI speeds up writing code'));
check('missing route returns custom 404 page', missing.status === 404 && missing.body.includes('Page not found'));
check('theme toggle and color-scheme meta exist', home.body.includes('theme-toggle') && home.body.includes('meta name="color-scheme" content="dark"'));
check('footer keeps GitHub/LinkedIn/YouTube', home.body.includes('github.com/pandasanjay') && home.body.includes('linkedin.com/in/pandasanjay') && home.body.includes('youtube.com/@sanjaypanda_'));
check('monogram mark is present', home.body.includes('>SP</span>'));

check('no email address was introduced', !all.includes('mailto:'));
check('no job-title self-labelling', !/principal|staff engineer|tech lead/i.test(all));
check('no tenure claims on public pages', !/15\+\s*yrs|15\s+years/i.test(all));
check('no London Software eyebrow on homepage', !home.body.includes('London · Software'));
check('no build-mechanics or CLI meta-talk on public pages', !/at build time|npm run /i.test(all));
check('no old feature-toggles entry', !all.includes('Feature Toggles'));
check('no coming-soon placeholders', !/coming soon/i.test(all));

assert.ok(checks.every((c) => c.pass), `${checks.filter((c) => !c.pass).length} acceptance checks failed`);
console.log('acceptance: all checks passed');
