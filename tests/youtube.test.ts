import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeXmlEntities,
  formatViews,
  getYouTubeVideos,
  parseYouTubeFeed,
  pickFeaturedAndLatest,
} from '../src/lib/youtube.ts';

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <yt:videoId>vid1</yt:videoId>
    <title>Hero &amp; Villain of Brain &#39;Focus&#39;</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=vid1"/>
    <published>2024-07-14T05:12:18+00:00</published>
    <media:group><media:statistics views="120"/></media:group>
  </entry>
  <entry>
    <yt:videoId>short1</yt:videoId>
    <title>Quick Short</title>
    <link rel="alternate" href="https://www.youtube.com/shorts/short1"/>
    <published>2024-06-20T04:21:58+00:00</published>
    <media:group><media:statistics views="900"/></media:group>
  </entry>
  <entry>
    <yt:videoId>vid2</yt:videoId>
    <title>Popular Deep Dive</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=vid2"/>
    <published>2024-03-17T18:56:51+00:00</published>
    <media:group><media:statistics views="771"/></media:group>
  </entry>
</feed>`;

test('decodeXmlEntities decodes common named and numeric entities', () => {
  assert.equal(decodeXmlEntities('A &amp; B &lt;tag&gt; &#39;ok&#39; &#x2192;'), "A & B <tag> 'ok' →");
});

test('parseYouTubeFeed extracts video metadata, Shorts, and view counts', () => {
  const parsed = parseYouTubeFeed(SAMPLE_XML);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0]?.title, "Hero & Villain of Brain 'Focus'");
  assert.equal(parsed[0]?.views, 120);
  assert.equal(parsed[0]?.isShort, false);
  assert.equal(parsed[1]?.isShort, true);
  assert.equal(parsed[2]?.views, 771);
  assert.equal(parsed[2]?.thumbnail, 'https://i.ytimg.com/vi/vid2/hqdefault.jpg');
});

test('formatViews formats counts human-readably', () => {
  assert.equal(formatViews(0), '');
  assert.equal(formatViews(1), '1 view');
  assert.equal(formatViews(771), '771 views');
  assert.equal(formatViews(1240), '1.2K views');
});

test('pickFeaturedAndLatest selects highest-view non-Short without duplicating in latest', () => {
  const parsed = parseYouTubeFeed(SAMPLE_XML);
  const { featured, latest } = pickFeaturedAndLatest(parsed, 3);
  assert.equal(featured?.id, 'vid2');
  assert.deepEqual(
    latest.map((v) => v.id),
    ['vid1'],
  );
});

test('getYouTubeVideos falls back to local snapshot when network fails', async () => {
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    const videos = await getYouTubeVideos({
      bypassCache: true,
      fetchImpl: async () => {
        throw new Error('offline');
      },
    });
    assert.ok(videos.length >= 10);
    assert.ok(videos.some((v) => v.id === 'KYZFQhfJIIQ'));
  } finally {
    console.warn = originalWarn;
  }
});
