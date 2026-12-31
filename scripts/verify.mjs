import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const manifest = JSON.parse(await readFile(join(root, 'src', 'wordpress.json'), 'utf8'));
const htmlFiles = (await readdir(dist, { recursive: true })).filter((file) => file.endsWith('.html'));
const site = 'https://arataxia.github.io';
const documents = new Map();

function htmlPath(pathname) {
  const path = decodeURIComponent(pathname).replace(/\/$/, '');
  return path.endsWith('.html') ? path : path + '/index.html';
}

for (const file of htmlFiles) {
  const html = await readFile(join(dist, file), 'utf8');
  assert.doesNotMatch(html, /ataraxia528491\.com\/wp-content\/uploads/i, file);
  documents.set('/' + file.replaceAll('\\', '/'), load(html));
}

const routes = Object.values(manifest.routes);
for (const path of [...routes, ...Object.values(manifest.terms).flat().map((term) => term.route)]) {
  assert(documents.has(htmlPath(path)), 'Missing route: ' + path);
}
for (const file of manifest.uploadFiles) await access(join(dist, 'uploads', file));

let postCount = 0;
let tocCount = 0;
let tocLinks = 0;
for (const [path, $] of documents) {
  if (!$('main .post-layout').length) continue;
  postCount++;
  const headings = $('[data-prose] h2, [data-prose] h3, [data-prose] h4, [data-prose] h5').toArray().map((heading) => $(heading).attr('id'));
  const links = $('.toc a').toArray().map((link) => $(link).attr('href'));
  assert(headings.every(Boolean), 'Missing heading id: ' + path);
  assert.equal(new Set(headings).size, headings.length, 'Duplicate heading id: ' + path);
  assert.equal($('.toc').length, Number(headings.length > 0), 'Unexpected TOC visibility: ' + path);
  assert(links.every((href) => href?.startsWith('#')), 'Non-fragment TOC link: ' + path);
  assert.deepEqual(links.map((href) => decodeURIComponent(href.slice(1))), headings, 'TOC targets differ from article headings: ' + path);
  tocCount += Number(headings.length > 0);
  tocLinks += links.length;
}
console.log('TOC:', tocCount + '/' + postCount, 'posts,', tocLinks, 'verified heading links.');

const errors = new Set();
let imageCount = 0;
let linkCount = 0;
async function verifyReference(source, raw, localOnly = false) {
  const url = new URL(raw, site + source);
  if (url.origin !== site) {
    if (localOnly) errors.add(source + ': non-local image ' + raw);
    return;
  }
  const target = documents.get(htmlPath(url.pathname));
  if (target) {
    const fragment = decodeURIComponent(url.hash.slice(1));
    if (fragment && !target('[id], [name]').toArray().some((node) =>
      target(node).attr('id') === fragment || target(node).attr('name') === fragment
    )) errors.add(source + ': missing fragment ' + raw);
    return;
  }
  try {
    const file = resolve(dist, '.' + decodeURIComponent(url.pathname));
    assert((await stat(file)).isFile());
  } catch {
    errors.add(source + ': missing file ' + raw);
  }
}

for (const [source, $] of documents) {
  for (const node of $('img').toArray()) {
    const image = $(node);
    assert(image.attr('src'), source + ': img without src');
    await verifyReference(source, image.attr('src'), true);
    imageCount++;
    for (const candidate of (image.attr('srcset') ?? '').split(',').filter(Boolean)) {
      await verifyReference(source, candidate.trim().split(/\s+/)[0], true);
      imageCount++;
    }
  }
  for (const node of $('a[href], link[href], script[src]').toArray()) {
    const raw = $(node).attr('href') ?? $(node).attr('src');
    if (!raw || /^https?:\/\/(www\.)?(ataraxia528491\.com|junhyuk8537\.mycafe24\.com)\//i.test(raw)) {
      errors.add(source + ': unresolved reference ' + raw);
      continue;
    }
    await verifyReference(source, raw);
    linkCount++;
  }
}
assert.equal(errors.size, 0, [...errors].join('\n'));
const index = JSON.parse(await readFile(join(dist, 'search-index.json'), 'utf8'));
assert(routes.every((path) => index.some((item) => item.route === path && item.title)));
assert(index.some((item) => item.text.includes('감각예측모델')));
const sample = routes.find((path) => path.startsWith('/ataraxia/'));
console.log('Archive routes:', manifest.terms.category.length, 'categories,', manifest.terms.tag.length, 'tags.');
console.log(routes.filter((path) => path.startsWith('/ataraxia/')).length, 'posts,',
  routes.filter((path) => !path.startsWith('/ataraxia/')).length, 'pages,',
  manifest.uploadFiles.length, 'upload files,', imageCount, 'image references,', linkCount, 'link references.');
console.log('Broken links/images and expired upload references: 0 across', documents.size, 'HTML files.');

const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const { port } = probe.address();
await new Promise((resolve) => probe.close(resolve));
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, [
  join(root, 'node_modules', 'astro', 'astro.js'), 'preview', '--host', '127.0.0.1', '--port', String(port),
], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
let output = '';
server.stdout.on('data', (chunk) => { output += chunk; });
server.stderr.on('data', (chunk) => { output += chunk; });
const exited = once(server, 'exit');

try {
  let ready = false;
  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    const response = await fetch(base, { signal: AbortSignal.timeout(700) }).catch(() => null);
    await response?.body?.cancel();
    if (response?.ok) {
      ready = true;
      break;
    }
    await sleep(100);
  }
  assert(ready, 'Astro preview did not start:\n' + output);
  for (const path of ['/', '/en/', '/ja/', sample, '/en' + sample, '/ja' + sample, '/about/', '/en/about/', '/ja/about/', '/sitemap/', '/en/sitemap/', '/ja/sitemap/', '/search/', '/en/search/', '/ja/search/', '/search-index.json', '/en/search-index.json', '/ja/search-index.json']) {
    const response = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(3000) });
    assert.equal(response.status, 200, path);
    await response.arrayBuffer();
    console.log('HTTP 200', path);
  }
} finally {
  server.kill();
  await exited;
  assert.equal(await fetch(base, { signal: AbortSignal.timeout(1000) }).then(() => true, () => false), false);
  console.log('Astro preview stopped.');
}
