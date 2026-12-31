import { getCollection, type CollectionEntry } from 'astro:content';
import wordpress from '../wordpress.json';
import { withLang, type Lang } from './i18n';

export const { terms } = wordpress;
const categories = new Map(terms.category.map(term => [term.id, term]));

function categoryDepth(id: number): number {
  const parent = categories.get(id)?.parent;
  return parent ? 1 + categoryDepth(parent) : 0;
}

export function primaryCategory(ids: number[]) {
  return terms.category
    .filter(term => ids.includes(term.id))
    .sort((a, b) => categoryDepth(b.id) - categoryDepth(a.id))[0];
}

export type AnyEntry =
  | CollectionEntry<'posts'>
  | CollectionEntry<'postsEn'>
  | CollectionEntry<'postsJa'>
  | CollectionEntry<'pages'>
  | CollectionEntry<'pagesEn'>
  | CollectionEntry<'pagesJa'>;

export interface LocalizedEntry {
  entry: AnyEntry;
  isPost: boolean;
  isFallback: boolean;
  isAutoTranslated: boolean;
  baseRoute: string;
}

export const fallbackImage = '/uploads/2025/10/castle-and-sea.webp';

export const posts = async () => (await getCollection('posts')).sort(
  (a, b) => b.data.date.getTime() - a.data.date.getTime(),
);

export async function localizedPosts(lang: Lang): Promise<LocalizedEntry[]> {
  const originals = await posts();
  if (lang === 'ko') {
    return originals.map(entry => ({
      entry,
      isPost: true,
      isFallback: false,
      isAutoTranslated: false,
      baseRoute: entry.data.route,
    }));
  }

  const translated = await getCollection(lang === 'en' ? 'postsEn' : 'postsJa');
  const byId = new Map<string, AnyEntry>(translated.map(e => [e.id, e]));
  const byRoute = new Map<string, AnyEntry>(translated.map(e => [e.data.route, e]));

  return originals.map(orig => {
    const tr = byId.get(orig.id) ?? byRoute.get(orig.data.route);
    if (tr) {
      return {
        entry: tr,
        isPost: true,
        isFallback: false,
        isAutoTranslated: tr.data.translation === 'auto',
        baseRoute: orig.data.route,
      };
    }
    return {
      entry: orig,
      isPost: true,
      isFallback: true,
      isAutoTranslated: false,
      baseRoute: orig.data.route,
    };
  });
}

export async function localizedPages(lang: Lang): Promise<LocalizedEntry[]> {
  const originals = await getCollection('pages');
  if (lang === 'ko') {
    return originals.map(entry => ({
      entry,
      isPost: false,
      isFallback: false,
      isAutoTranslated: false,
      baseRoute: entry.data.route,
    }));
  }

  const translated = await getCollection(lang === 'en' ? 'pagesEn' : 'pagesJa');
  const byId = new Map<string, AnyEntry>(translated.map(e => [e.id, e]));
  const byRoute = new Map<string, AnyEntry>(translated.map(e => [e.data.route, e]));

  return originals.map(orig => {
    const tr = byId.get(orig.id) ?? byRoute.get(orig.data.route);
    if (tr) {
      return {
        entry: tr,
        isPost: false,
        isFallback: false,
        isAutoTranslated: tr.data.translation === 'auto',
        baseRoute: orig.data.route,
      };
    }
    return {
      entry: orig,
      isPost: false,
      isFallback: true,
      isAutoTranslated: false,
      baseRoute: orig.data.route,
    };
  });
}

export const pageLink = (page: number, lang: Lang = 'ko') =>
  withLang(page === 1 ? '/' : '/page/' + page + '/', lang);

export type RevisionEntry = CollectionEntry<'revisions'>;

export const revisionSnapshots = async (): Promise<RevisionEntry[]> =>
  await getCollection('revisions');

export function revisionArchiveRoute(parentRoute: string, version: string): string {
  const cleanParent = parentRoute.endsWith('/') ? parentRoute : `${parentRoute}/`;
  const cleanVersion = version.replace(/^\/+|\/+$/g, '');
  return `${cleanParent}${cleanVersion}/`;
}

export function formatShortDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '';
  const m = parts.find((p) => p.type === 'month')?.value ?? '';
  const d = parts.find((p) => p.type === 'day')?.value ?? '';
  return `${y}.${m}.${d}`;
}
