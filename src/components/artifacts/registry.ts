// An artifact is an entry-specific inline SVG/diagram component rendered above
// the prose when the entry has one.
//
// Keeping artifacts keyed by entry id here means deleting or renaming a content
// file silently drops its artifact — the acceptance test checks that the known
// artifact still renders, so a rename surfaces there.
import StreamingPlatform from './StreamingPlatform.astro';

export const artifactById = {
  'building-customer-data-platform': StreamingPlatform,
} as const;
