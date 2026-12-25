import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { load } from 'cheerio';
import Turndown from 'turndown';

const root = new URL('../', import.meta.url);
const backup = resolve(process.argv[2] ?? join(homedir(), 'wp_backup_ataraxia'));
const sourceUploads = join(backup, 'media', 'wp-content', 'uploads');
const oldHost = 'ataraxia528491.com';
const uploadPrefix = '/wp-content/uploads/';
const pageRoutes = { 7: 'about', 2: 'sitemap', 564: 'notice', 13: 'board' };
const decodeText = (html) => load(html, {}, false).text();
const readJson = async (name) => JSON.parse(await readFile(join(backup, 'api', name + '.json'), 'utf8'));
const [posts, pages, categories, tags, media] = await Promise.all(
  ['posts', 'pages', 'categories', 'tags', 'media'].map(readJson),
);

const uploadFiles = (await readdir(sourceUploads, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(sourceUploads.length + 1).replaceAll('\\', '/'))
  .sort();
const uploads = new Map(uploadFiles.map((file) => [file.normalize('NFC'), file]));
const missing = new Set();
const substitutions = new Map();
const toUrlPath = (file) => file.split('/').map(encodeURIComponent).join('/');
const sizeSuffix = /-\d+x\d+(?=\.[^.]+$)/;

function mapUpload(url) {
  const requested = decodeURIComponent(url.pathname.slice(uploadPrefix.length)).normalize('NFC');
  const source = uploads.get(requested);
  if (source) return '/uploads/' + toUrlPath(source) + url.hash;

  const base = requested.replace(sizeSuffix, '');
  const alternate = uploads.get(base) ??
    uploadFiles.find((file) => file.normalize('NFC').replace(/-e\d+(?=\.[^.]+$)/, '') === base);
  if (alternate) {
    substitutions.set(requested, alternate);
    return '/uploads/' + toUrlPath(alternate) + url.hash;
  }
  missing.add(requested);
}

const entries = [
  ...posts.map((item) => ({ item, collection: 'posts', route: '/ataraxia/' + item.id + '/' })),
  ...pages.map((item) => ({ item, collection: 'pages', route: '/' + (pageRoutes[item.id] ?? decodeURIComponent(item.slug)) + '/' })),
];
const terms = Object.fromEntries(Object.entries({ category: categories, tag: tags }).map(([type, items]) => [
  type,
  items.map((item) => ({
    id: item.id,
    name: decodeText(item.name),
    slug: decodeURIComponent(item.slug),
    ...(type === 'category' && { parent: item.parent ?? 0 }),
    route: '/' + type + '/' + encodeURIComponent(decodeURIComponent(item.slug)) + '/',
  })),
]));
const byPath = new Map([['', '/']]);
const byId = new Map(entries.map(({ item, route }) => [String(item.id), route]));
const pathKey = (value) => decodeURIComponent(new URL(value).pathname).replace(/\/$/, '');
for (const { item, route } of entries) byPath.set(pathKey(item.link), route);
for (const [type, items] of Object.entries({ category: categories, tag: tags })) {
  items.forEach((item, index) => byPath.set(pathKey(item.link), terms[type][index].route));
}

function mapLink(raw) {
  if (!raw || raw.startsWith('#')) return raw;
  const url = new URL(raw, 'https://' + oldHost);
  if (url.pathname.startsWith(uploadPrefix) && [oldHost, 'junhyuk8537.mycafe24.com'].includes(url.hostname)) {
    return mapUpload(url);
  }
  if (url.hostname !== oldHost) return raw;
  const id = url.searchParams.get('p') ?? url.searchParams.get('page_id');
  if (id && byId.has(id)) return byId.get(id) + url.hash;
  if (url.searchParams.has('s')) return '/search/?q=' + encodeURIComponent(url.searchParams.get('s'));
  if (/^\/ataraxia\/date\/\d{4}\/\d{2}\/?$/.test(url.pathname)) return pathKey(url) + '/';
  const local = byPath.get(pathKey(url));
  if (local) return local + url.hash;
  throw new Error('Unmapped WordPress URL: ' + raw);
}

const markdown = new Turndown({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
markdown.keep(['figure', 'details', 'table', 'sup', 'sub', 'math']);
const escapeMarkdown = markdown.escape.bind(markdown);
markdown.escape = (value) => escapeMarkdown(value).replaceAll('~', '\\~');
markdown.addRule('inlineEmphasis', {
  filter: ['strong', 'b', 'em', 'i'],
  replacement: (_, node) => node.outerHTML,
});
markdown.addRule('anchoredHtml', {
  filter: (node) => node.hasAttribute('id') || node.hasAttribute('name'),
  replacement: (_, node) => node.isBlock ? '\n\n' + node.outerHTML + '\n\n' : node.outerHTML,
});
markdown.addRule('imageWithSources', {
  filter: 'img',
  replacement: (_, node) => node.outerHTML,
});
markdown.addRule('hardBreak', { filter: 'br', replacement: () => '<br>' });

function convert(html, collection) {
  const $ = load(html, {}, false);
  $('script, .wp-block-spacer').remove();
  if (collection === 'posts') {
    $('hr + p').each((_, node) => {
      const paragraph = $(node);
      const strong = paragraph.children('strong');
      const heading = strong.text().trim();
      if (strong.length === 1 && heading && heading === paragraph.text().trim()) {
        paragraph.replaceWith($('<h2>').text(heading));
      }
    });
  }
  $('[src], [href]').each((_, node) => {
    const element = $(node);
    for (const key of ['src', 'href']) {
      if (!element.attr(key)) continue;
      const value = mapLink(element.attr(key));
      if (value) element.attr(key, value);
      else if (node.name === 'img') throw new Error('Missing body image: ' + element.attr(key));
      else element.removeAttr(key);
    }
  });
  $('[srcset]').each((_, node) => {
    const candidates = $(node).attr('srcset').split(',').flatMap((candidate) => {
      const [url, size] = candidate.trim().split(/\s+/);
      const candidateUrl = new URL(url, 'https://' + oldHost);
      if (candidateUrl.pathname.startsWith(uploadPrefix) && !uploads.has(decodeURIComponent(candidateUrl.pathname.slice(uploadPrefix.length)).normalize('NFC'))) return [];
      const mapped = mapLink(url);
      return mapped ? [[mapped, size].filter(Boolean).join(' ')] : [];
    });
    if (candidates.length) $(node).attr('srcset', [...new Set(candidates)].join(', '));
    else $(node).removeAttr('srcset');
  });
  $('img').attr({ loading: 'lazy', decoding: 'async' });
  return markdown.turndown($.html());
}

const mediaById = new Map(media.map((item) => [item.id, item]));
const rendered = entries.map(({ item, collection, route }) => {
  const body = convert(item.content.rendered, collection);
  const featured = mediaById.get(item.featured_media);
  const data = {
    title: decodeText(item.title.rendered),
    route,
    date: item.date,
    wordpressId: item.id,
    categories: item.categories ?? [],
    tags: item.tags ?? [],
    ...(featured && { image: mapLink(featured.source_url), imageAlt: featured.alt_text ?? '' }),
  };
  const frontmatter = Object.entries(data).filter(([, value]) => value !== undefined)
    .map(([key, value]) => key + ': ' + JSON.stringify(value)).join('\n');
  return { collection, route, id: item.id, text: '---\n' + frontmatter + '\n---\n\n' + body + '\n' };
});

await mkdir(new URL('public/uploads/', root), { recursive: true });
await cp(sourceUploads, new URL('public/uploads/', root), { recursive: true, force: false });
for (const collection of ['posts', 'pages']) {
  await mkdir(new URL('src/content/' + collection + '/', root), { recursive: true });
}
for (const { collection, id, text } of rendered) {
  await writeFile(new URL('src/content/' + collection + '/wp-' + id + '.md', root), text);
}
await writeFile(new URL('src/wordpress.json', root), JSON.stringify({
  terms,
  routes: Object.fromEntries(rendered.map(({ id, route }) => [id, route])),
  uploadFiles,
  substitutions: Object.fromEntries(substitutions),
  unavailableVariants: [...missing].sort(),
}, null, 2) + '\n');
console.log('Imported ' + posts.length + ' posts, ' + pages.length + ' pages, ' +
  categories.length + ' categories, ' + tags.length + ' tags, ' + uploadFiles.length + ' uploads.');
console.log('Upload substitutions:', Object.fromEntries(substitutions));
console.log('Unavailable optional variants:', [...missing]);
