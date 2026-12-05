// Shared content helpers for Notes and Blog collections.

export type ContentItem = {
  id: string;
  body?: string;
  data: {
    date?: Date;
    draft?: boolean;
    tags?: string[];
    aiPolished?: boolean;
    rawNote?: string;
    relatedNotes?: string[];
  };
};

export type HeadingLike = { depth: number };

export type NoteProvenance = {
  hasRaw: boolean;
  isAiPolished: boolean;
  hasFactCheck: boolean;
  hasSolutions: boolean;
  hasAnyAi: boolean;
  isPureHuman: boolean;
};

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

function stripNonPrimaryHtml(body: string | undefined): string {
  return (body ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<details\b[\s\S]*?<\/details>/gi, '')
    .replace(/<div\s+class="explore-divider"[\s\S]*?<\/div>/gi, '');
}

export function excerpt(body: string | undefined, limit = 200): string {
  const text = stripNonPrimaryHtml(body)
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith('#') && !part.startsWith('<details'))
    .map((part) =>
      part
        .replace(/<[^>]+>/g, '')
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
  const words = stripNonPrimaryHtml(body)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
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

export function getNoteProvenance(entry: ContentItem): NoteProvenance {
  const body = entry.body ?? '';
  const hasRaw = Boolean(entry.data.rawNote && entry.data.rawNote.trim().length > 0);
  const isAiPolished = Boolean(entry.data.aiPolished || hasRaw);
  const hasFactCheck =
    /<details\b[^>]*class="[^"]*\bdetails-fact-check\b[^"]*"/i.test(body) ||
    /<summary>[\s\S]*?(?:Fact\s*Check|Research\s*&amp;\s*Fact\s*Check)[\s\S]*?<\/summary>/i.test(body);
  const hasSolutions = /<details\b[^>]*class="[^"]*\bdetails-solution\b[^"]*"/i.test(body);
  const hasAnyAi = isAiPolished || hasFactCheck || hasSolutions;
  return {
    hasRaw,
    isAiPolished,
    hasFactCheck,
    hasSolutions,
    hasAnyAi,
    isPureHuman: !hasAnyAi,
  };
}

export function getRelatedNotes<T extends ContentItem>(
  current: T,
  allNotes: T[],
  limit = 2,
): T[] {
  if (limit <= 0) return [];
  const byId = new Map(allNotes.map((n) => [n.id, n]));
  const picked: T[] = [];
  const seen = new Set<string>([current.id]);

  // 1. Honor explicit relatedNotes frontmatter first
  for (const slug of current.data.relatedNotes ?? []) {
    if (picked.length >= limit) break;
    if (seen.has(slug)) continue;
    const match = byId.get(slug);
    if (match) {
      picked.push(match);
      seen.add(slug);
    }
  }

  if (picked.length >= limit) return picked;

  // 2. Fill remaining slots by shared-tag overlap, then newest date
  const currentTags = new Set(
    (current.data.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean),
  );

  const candidates = allNotes
    .filter((n) => !seen.has(n.id))
    .map((n) => {
      const shared = (n.data.tags ?? []).reduce((acc, raw) => {
        const tag = raw.trim().toLowerCase();
        return acc + (currentTags.has(tag) ? 1 : 0);
      }, 0);
      return { note: n, shared };
    })
    .sort((a, b) => b.shared - a.shared || byDateDesc(a.note, b.note));

  for (const { note } of candidates) {
    if (picked.length >= limit) break;
    picked.push(note);
  }

  return picked;
}
