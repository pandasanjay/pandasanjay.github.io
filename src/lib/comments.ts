export interface GiscusConfig {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  mapping: 'pathname' | 'url' | 'title' | 'og:title';
  strict: '0' | '1';
  reactionsEnabled: '0' | '1';
  emitMetadata: '0' | '1';
  inputPosition: 'top' | 'bottom';
  lang: string;
  loading: 'lazy' | 'eager';
}

export const GISCUS_CONFIG: GiscusConfig = {
  repo: 'pandasanjay/pandasanjay.github.io',
  repoId: 'MDEwOlJlcG9zaXRvcnkxNzY1MzU1NDI=',
  category: 'Announcements',
  // Populate with the Announcements category GraphQL ID after enabling GitHub Discussions
  // and installing the Giscus GitHub App on pandasanjay/pandasanjay.github.io.
  categoryId: 'DIC_kwDOCoW39s4DMsKN',
  mapping: 'pathname',
  strict: '1',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'top',
  lang: 'en',
  loading: 'lazy',
};

/** Maps the site theme token to the corresponding Giscus theme. */
export function getGiscusTheme(theme: 'dark' | 'light'): 'transparent_dark' | 'light' {
  return theme === 'light' ? 'light' : 'transparent_dark';
}

/** Returns true when a note or blog post should display the comment section. */
export function shouldShowComments(data: { draft?: boolean; comments?: boolean }): boolean {
  return !data.draft && data.comments !== false;
}

/** Returns true only when required Giscus repository and category identifiers are set. */
export function isCommentsConfigured(
  config: Pick<GiscusConfig, 'repo' | 'repoId' | 'category' | 'categoryId'>,
): boolean {
  return Boolean(
    config.repo.trim() &&
    config.repoId.trim() &&
    config.category.trim() &&
    config.categoryId.trim(),
  );
}
