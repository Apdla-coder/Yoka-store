/* Supabase adapter: the store's backend behind the same async seam.
   The database owns the commercial facts (name, price, stock, category,
   description, image). The design data (renders, colourways, facts, variants)
   stays in the local seed, because it is what the pages are built from and it
   is not something a row should be able to break. A row that is not in the
   seed is ignored: the store never invents a product it cannot render.

   Every read falls back to the local seed. A slow or unreachable backend costs
   the shop nothing. */

import { localCatalogue } from './adapter-local';
import { products as seed } from './products';
import { type CatalogueSource, type Product, type ProductQuery } from './schema';

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const TIMEOUT_MS = 2500;

type Row = {
    id: string;
    name?: string;
    category?: string;
    price?: number;
    description?: string;
    image?: string;
    stock?: number;
    sort?: number;
    active?: boolean;
    compare_at?: number | null;
    badge?: string | null;
    features?: { label: string; value: string }[] | null;
    media?: unknown;
    variants?: unknown;
};

/* الميديا بتيجي من الداتابيز زي ما هي؛ بنقبل الصور والفيديو بس، وبنتجاهل أي
   عنصر مش مفهوم بدل ما نكسر الصفحة */
function readMedia(raw: unknown): { t: 'image' | 'video'; url: string; poster?: string }[] {
    if (!Array.isArray(raw)) return [];
    const out: { t: 'image' | 'video'; url: string; poster?: string }[] = [];
    raw.forEach((x) => {
        if (!x || typeof x !== 'object') return;
        const o = x as { t?: unknown; u?: unknown; url?: unknown; p?: unknown; poster?: unknown };
        const url = typeof o.u === 'string' ? o.u : typeof o.url === 'string' ? o.url : '';
        if (!/^https?:\/\//i.test(url)) return;
        const t = o.t === 'video' ? 'video' : 'image';
        const poster = typeof o.p === 'string' ? o.p : typeof o.poster === 'string' ? o.poster : undefined;
        out.push(t === 'video' ? { t, url, poster } : { t, url });
    });
    return out;
}

/* المقاسات بتيجي من عمود variants لو موجود في الجدول. العمود مش موجود عند
   الكل، فبنطلب بالعمود الأول، ولو الطلب رجع خطأ بنطلبه من غيره عشان المتجر
   ما يقفش. */
function readVariants(raw: unknown): { id: string; label: string; price: number | null; stock: number | null }[] {
    if (!Array.isArray(raw)) return [];
    const out: { id: string; label: string; price: number | null; stock: number | null }[] = [];
    raw.forEach((x) => {
        if (!x || typeof x !== 'object') return;
        const o = x as { label?: unknown; name?: unknown; l?: unknown; price?: unknown; p?: unknown; stock?: unknown; s?: unknown };
        const label = typeof o.label === 'string' ? o.label : typeof o.l === 'string' ? o.l : typeof o.name === 'string' ? o.name : '';
        if (!label.trim()) return;
        const price = typeof o.price === 'number' ? o.price : typeof o.p === 'number' ? o.p : null;
        const stock = typeof o.stock === 'number' ? o.stock : typeof o.s === 'number' ? o.s : null;
        out.push({
            id: label.trim().toLowerCase().replace(/\s+/g, '-'),
            label: label.trim(),
            price: price !== null && price > 0 ? price : null,
            stock,
        });
    });
    return out;
}

const COLS = 'id,name,category,price,description,image,stock,sort,active,compare_at,badge,features,media';
let hasVariants: boolean | null = null;
let cache: { at: number; rows: Row[] | null } | null = null;

async function fetchRows(select: string): Promise<Row[] | null> {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
        const res = await fetch(`${URL}/rest/v1/products?select=${select}&active=eq.true&order=sort.asc`, {
            headers: { apikey: KEY, Accept: 'application/json' },
            signal: ctl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const rows = (await res.json()) as Row[];
        if (!Array.isArray(rows) || rows.length === 0) throw new Error('empty');
        return rows;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

async function readRows(): Promise<Row[] | null> {
    const now = Date.now();
    if (cache && now - cache.at < 60_000) return cache.rows;
    let rows: Row[] | null = null;
    if (hasVariants !== false) {
        rows = await fetchRows(COLS + ',variants');
        if (rows) hasVariants = true;
        else if (hasVariants === null) hasVariants = false;
    }
    if (!rows) rows = await fetchRows(COLS);
    cache = { at: now, rows };
    return rows;
}

/* A product added from the admin page has no design data in the seed, so it
   gets the store's own defaults: the cream/plum palette, the uploaded photo and
   a single variant. Nothing is invented about it beyond that. */
function fromRow(r: Row, order: number): Product {
    return {
        id: r.id,
        slug: r.id,
        name: r.name || r.id,
        tagline: r.name || r.id,
        short: r.description || '',
        description: r.description || '',
        category: r.category || 'skincare',
        price: r.price ?? 0,
        compareAt: typeof r.compare_at === 'number' && r.compare_at > 0 ? r.compare_at : null,
        currency: 'EGP',
        images: r.image ? [{ url: r.image, alt: r.name || r.id, role: 'photo' }] : [],
        colorway: { field: '#8C2A4A', fieldDeep: '#1F0F18', ink: '#E9A6BB', glow: '#F2A8BE', word: 'YOKA' },
        variantLabel: 'الحجم',
        variants: readVariants(r.variants).length ? readVariants(r.variants) : [{ id: 'one', label: 'قطعة واحدة' }],
        available: (r.stock ?? 0) > 0,
        stock: r.stock ?? 0,
        featured: false,
        order,
        facts: Array.isArray(r.features) ? r.features : [],
        badge: r.badge?.trim() || null,
        media: readMedia(r.media),
    };
}

function merge(rows: Row[]): Product[] {
    const byId = new Map(rows.map((r) => [r.id, r]));
    const out: Product[] = [];
    for (const p of seed) {
        const r = byId.get(p.id);
        if (!r) continue;
        out.push({
            ...p,
            name: r.name?.trim() || p.name,
            price: typeof r.price === 'number' && r.price > 0 ? r.price : p.price,
            stock: typeof r.stock === 'number' ? r.stock : p.stock,
            available: (typeof r.stock === 'number' ? r.stock : (p.stock ?? 1)) > 0,
            description: r.description?.trim() || p.description,
            order: typeof r.sort === 'number' ? r.sort : p.order,
            compareAt: typeof r.compare_at === 'number' && r.compare_at > 0 ? r.compare_at : p.compareAt,
            badge: r.badge?.trim() || p.badge,
            facts: Array.isArray(r.features) && r.features.length > 0 ? r.features : p.facts,
            media: readMedia(r.media),
            /* المقاسات اللي بتتكتب من اللوحة بتحل محل مقاسات التصميم */
            variants: readVariants(r.variants).length > 0 ? readVariants(r.variants) : p.variants,
        });
    }
    // products that exist only in the database (added from the admin page)
    for (const r of rows) {
        if (seed.some((p) => p.id === r.id)) continue;
        out.push(fromRow(r, typeof r.sort === 'number' ? r.sort : 99));
    }
    return out.length > 0 ? out.sort((a, b) => a.order - b.order) : [...seed].sort((a, b) => a.order - b.order);
}

async function all(): Promise<Product[]> {
    const rows = await readRows();
    return rows ? merge(rows) : localCatalogue.getProducts();
}

export const supabaseCatalogue: CatalogueSource = {
    async getCategories() {
        return localCatalogue.getCategories();
    },

    async getProducts(query: ProductQuery = {}) {
        let rows = await all();
        if (query.category) rows = rows.filter((p) => p.category === query.category);
        if (query.available !== undefined) rows = rows.filter((p) => p.available === query.available);
        if (query.featured !== undefined) rows = rows.filter((p) => p.featured === query.featured);
        if (query.limit) rows = rows.slice(0, query.limit);
        return rows;
    },

    async getProduct(slug: string) {
        return (await all()).find((p) => p.slug === slug) ?? null;
    },

    async getFeatured(limit = 5) {
        return (await all()).filter((p) => p.featured).slice(0, limit);
    },
};
