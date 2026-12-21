/* GitHub Pages serves a real file or a directory index; it has no SPA rewrite.
   So every route the store can be opened on directly gets its own copy of the
   built index.html, plus a 404.html fallback for anything else. The app boots
   from any depth and the router resolves the path.

   Each copy carries that route's own Arabic title, description and share tags
   in the HTML itself, so a cold load (or a link preview) shows the right name
   before React runs. The client keeps them in step after navigation. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const DOCS = 'docs';
const BASE = 'https://apdla-coder.github.io/Yoka-store';
const SITE = 'YOKA STORE';
const html = readFileSync(join(DOCS, 'index.html'), 'utf8');

const productsSrc = readFileSync('src/data/products.ts', 'utf8');
const products = [...productsSrc.matchAll(/slug: '([a-z0-9-]+)',\s*\n\s*name: '([^']*)'/g)].map((m) => ({ slug: m[1], name: m[2] }));

const pagesSrc = readFileSync('src/data/docs.ts', 'utf8');
const docs = [...pagesSrc.matchAll(/slug: '\/([a-z0-9-]+)',\s*\n\s*title: '([^']*)',\s*\n\s*lede: '([^']*)'/g)].map((m) => ({ slug: m[1], title: m[2], lede: m[3] }));

const FIXED = {
    shop: { t: `كل المنتجات — ${SITE}`, d: 'كل منتجات يوكا ستور في صفحة واحدة، مع بحث وترتيب بالسعر.' },
    cart: { t: `السلة — ${SITE}`, d: 'اللي اخترته من يوكا ستور، والشحن والاستبدال قبل ما تكمل.' },
    checkout: { t: `إتمام الطلب — ${SITE}`, d: 'أربع خطوات بسيطة: بياناتك، المراجعة، التأكيد. واجهة تجريبية بدون دفع حقيقي.' },
    wishlist: { t: `المفضلة — ${SITE}`, d: 'المنتجات اللي حفظتها في يوكا ستور، بترجع ليها في أي وقت.' },
    admin: { t: `لوحة الإدارة — YOKA STORE`, d: 'إدارة منتجات وأوردرات متجر يوكا ستور.' },
    consult: { t: `مستشار YOKA — إيه اللي يناسب بشرتك`, d: 'اكتبي مشكلتك في البشرة والمستشار يرشحلك من منتجات يوكا ستور. نسخة تجريبية بدون تشخيص طبي.' },
};

const routes = [];
for (const [slug, v] of Object.entries(FIXED)) routes.push({ path: slug, title: v.t, desc: v.d, type: 'website' });
for (const d of docs) routes.push({ path: d.slug, title: `${d.title} — ${SITE}`, desc: d.lede, type: 'website' });
for (const p of products) {
    routes.push({
        path: `product/${p.slug}`,
        title: `${p.name} — ${SITE}`,
        desc: `${p.name} من يوكا ستور، بأسعار مكتوبة وشحن لكل المحافظات.`,
        type: 'product',
    });
}

function metaAttr(tag, key, value) {
    const re = new RegExp(`<meta ${tag}="${key}" content="[^"]*" />`);
    return re.test(value) ? value : value;
}

function inject(base, { path, title, desc, type }) {
    const url = `${BASE}/${path === '' ? '' : path + '/'}`;
    let out = base
        .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
        .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${desc}" \/>`)
        .replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${type}" \/>`)
        .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" \/>`)
        .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${desc}" \/>`)
        .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" \/>`)
        .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" \/>`)
        .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${desc}" \/>`);
    if (!out.includes(`<title>${title}</title>`)) throw new Error('title injection failed for ' + path);
    return out;
}

// Home keeps the built index.html, with the home meta it already carries.
for (const r of routes) {
    const dir = join(DOCS, r.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), inject(html, r));
}
writeFileSync(join(DOCS, '404.html'), inject(html, {
    path: '404',
    title: `الصفحة مش موجودة — ${SITE}`,
    desc: 'الصفحة اللي بتدور عليها مش موجودة في يوكا ستور. ارجع للمنتجات أو للرئيسية.',
    type: 'website',
}));

console.log('prerendered:', routes.length + 1, 'files (routes:', routes.map((r) => r.path).join(', '), '+ 404)');
