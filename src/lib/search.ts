import { load } from 'cheerio';
import { marked } from 'marked';
import { localizedPages, localizedPosts } from './blog';
import { withLang, type Lang } from './i18n';

export async function buildSearchIndex(lang: Lang) {
  const entries = [...await localizedPosts(lang), ...await localizedPages(lang)];
  return Promise.all(entries.map(async ({ entry, baseRoute }) => {
    const html = await marked.parse(entry.body ?? '');
    const $ = load(html, {}, false);
    $('p, li, summary, figcaption, h2, h3, br').after(' ');
    return {
      title: entry.data.title,
      route: withLang(baseRoute, lang),
      text: $.root().text().replace(/\s+/g, ' ').trim(),
    };
  }));
}
