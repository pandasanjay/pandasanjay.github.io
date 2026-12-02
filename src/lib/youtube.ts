import fallbackVideos from '../data/youtube-fallback.json' with { type: 'json' };

export const YOUTUBE_CHANNEL_ID = 'UCtJw0kfXaXv-mJ61CJ-CCvA';
export const YOUTUBE_HANDLE = '@sanjaypanda_';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@sanjaypanda_';
export const YOUTUBE_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

export type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  published: string;
  views: number;
  isShort: boolean;
  thumbnail: string;
};

export function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)));
}

export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  const videos: YouTubeVideo[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  for (const match of xml.matchAll(entryRegex)) {
    const entry = match[1] ?? '';
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim() ?? '';
    const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? '';
    const url = entry.match(/<link\s+rel="alternate"\s+href="([^"]+)"/)?.[1]?.trim() ?? '';
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() ?? '';
    const viewsRaw = entry.match(/<media:statistics\s+[^>]*views="(\d+)"/)?.[1];

    if (!id || !rawTitle) continue;

    const resolvedUrl = url || `https://www.youtube.com/watch?v=${id}`;
    videos.push({
      id,
      title: decodeXmlEntities(rawTitle),
      url: resolvedUrl,
      published,
      views: viewsRaw ? Number.parseInt(viewsRaw, 10) : 0,
      isShort: resolvedUrl.includes('/shorts/'),
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }
  return videos;
}

export function formatViews(views: number): string {
  if (!Number.isFinite(views) || views <= 0) return '';
  if (views === 1) return '1 view';
  if (views >= 1000) {
    const compact = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(views);
    return `${compact} views`;
  }
  return `${new Intl.NumberFormat('en-US').format(views)} views`;
}

export function pickFeaturedAndLatest(
  videos: YouTubeVideo[],
  latestCount = 3,
): { featured: YouTubeVideo | undefined; latest: YouTubeVideo[] } {
  const longForm = videos.filter((video) => !video.isShort);
  const pool = longForm.length > 0 ? longForm : videos;
  if (pool.length === 0) return { featured: undefined, latest: [] };

  const featured = [...pool].sort((a, b) => b.views - a.views)[0];
  const latest = pool.filter((video) => video.id !== featured?.id).slice(0, latestCount);
  return { featured, latest };
}

let cachedVideos: Promise<YouTubeVideo[]> | null = null;
let hasWarnedFallback = false;

export async function getYouTubeVideos(options?: {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  bypassCache?: boolean;
}): Promise<YouTubeVideo[]> {
  const useCache = !options?.fetchImpl && !options?.bypassCache;
  if (useCache && cachedVideos) return cachedVideos;

  const loader = (async () => {
    const fetchFn = options?.fetchImpl ?? fetch;
    const timeoutMs = options?.timeoutMs ?? 5000;
    try {
      const response = await fetchFn(YOUTUBE_FEED_URL, {
        headers: { Accept: 'application/atom+xml, application/xml, text/xml' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const xml = await response.text();
      const parsed = parseYouTubeFeed(xml);
      if (parsed.length > 0) return parsed;
      throw new Error('Empty YouTube feed');
    } catch (error) {
      if (!hasWarnedFallback) {
        hasWarnedFallback = true;
        console.warn(`[youtube] Using checked-in fallback snapshot (${error instanceof Error ? error.message : String(error)})`);
      }
      return fallbackVideos as YouTubeVideo[];
    }
  })();

  if (useCache) cachedVideos = loader;
  return loader;
}
