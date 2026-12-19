/* GitHub Pages serves a real file or a directory index; it has no SPA rewrite.
   So every route the store can be opened on directly gets its own copy of the
   built index.html, plus a 404.html fallback for anything else. The app boots
   from any depth and the router resolves the path. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DOCS = 'docs';
const html = readFileSync(join(DOCS, 'index.html'), 'utf8');

const src = readFileSync('src/data/products.ts', 'utf8');
const ids = [...src.matchAll(/^\s{8}id: '([a-z0-9-]+)'/gm)].map((m) => m[1]);

const routes = ['shop', 'cart', 'checkout', 'about', 'returns', 'shipping', 'faq', 'contact', ...ids.map((id) => `product/${id}`)];

writeFileSync(join(DOCS, '404.html'), html);
for (const r of routes) {
    const dir = join(DOCS, r);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), html);
}
console.log('prerendered:', routes.length + 1, 'files (routes:', routes.join(', '), '+ 404)');
