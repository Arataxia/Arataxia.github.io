import { getCollection } from 'astro:content';
import { load } from 'cheerio';
import { marked } from 'marked';

export async function GET() {
  const entries = [...await getCollection('posts'), ...await getCollection('pages')];
  const index = await Promise.all(entries.map(async (entry) => {
    const html = await marked.parse(entry.body ?? '');
    const $ = load(html, {}, false);
    $('p, li, summary, figcaption, h2, h3, br').after(' ');
    return {
      title: entry.data.title,
      route: entry.data.route,
      text: $.root().text().replace(/\s+/g, ' ').trim(),
    };
  }));
  return Response.json(index);
}
