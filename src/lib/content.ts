// Shared content helpers for Notes and Blog collections.

export type ContentItem = {
  id: string;
  data: {
    date?: Date;
    draft?: boolean;
    tags?: string[];
  };
};

export type HeadingLike = { depth: number };

// Visibility rule: drafts render in dev only, never in production builds or RSS.
export function isLive(entry: ContentItem): boolean {
  const isDev = Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
  return isDev || !entry.data.draft;
}

export function byDateDesc<T extends ContentItem>(a: T, b: T): number {
  const aTime = a.data.date?.valueOf() ?? 0;
  const bTime = b.data.date?.valueOf() ?? 0;
  return bTime - aTime || a.id.localeCompare(b.id);
}

export function excerpt(body: string | undefined, limit = 200): string {
  const text = (body ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith('#') && !part.startsWith('<details'))
    .map((part) =>
      part
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`>]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean)
    .join(' ');

  if (text.length <= limit) return text;
  return `${text.slice(0, limit).replace(/\s+\S*$/, '')}…`;
}

export function formatDate(date: Date | undefined): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatMonth(date: Date | undefined): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function readingTime(body: string | undefined): string {
  const words = (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export function shouldShowToc(headings: HeadingLike[]): boolean {
  return headings.filter((heading) => heading.depth === 2).length >= 4;
}

export function collectTags(entries: ContentItem[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const raw of entry.data.tags ?? []) {
      const tag = raw.trim().toLowerCase();
      if (!tag) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }));
}
