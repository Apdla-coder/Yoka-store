/* محتوى الصفحات: صف واحد لكل قسم في جدول site_content، والمتجر بيقراه وقت
   التحميل. كل قسم ليه افتراضي هنا، فلو الصف مش موجود أو القراءة فشلت المتجر
   بيرجع للشكل اللي هو عليه دلوقتي. */

import { useEffect, useState } from 'react';

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';

export type Cat = { id: string; label: string };
export type HeroCopy = { kicker: string; title: string; sub: string; cta: string; href: string; ids: string[] };
export type OfferItem = { id: string; note: string };
export type Seasonal = {
    on: boolean;
    title: string;
    body: string;
    ids: string[];
    // أجواء الشتاء: كلها مقفولة لحد ما تتفتح من اللوحة
    snow: boolean;
    heroLine: string;
    giftIds: string[];
    ribbon: boolean;
    // الثيم الكامل: بابا نويل والشجرة والهدايا
    theme: boolean;
};

export type Content = {
    cats: Cat[];
    hero: HeroCopy;
    order: string[];
    hidden: string[];
    bestsellers: { title: string; ids: string[] };
    offers: { on: boolean; title: string; items: OfferItem[] };
    seasonal: Seasonal;
};

export const SECTION_LABEL: Record<string, string> = {
    hero: 'الهيرو',
    cats: 'الفئات',
    consult: 'كارت المستشار',
    essentials: 'خمسة أساسيات',
    editorial: 'صورة وكلام',
    bestsellers: 'من المتجر',
    offers: 'العروض',
    seasonal: 'قسم موسمي',
    sealband: 'شريط العلامة',
    trust: 'سطر الطمأنينة',
    cards: 'كروت قبل الشراء',
};

export const DEFAULTS: Content = {
    cats: [
        { id: 'makeup', label: 'مكياج' },
        { id: 'skincare', label: 'سكين كير' },
        { id: 'perfume', label: 'عطور' },
    ],
    hero: { kicker: '', title: '', sub: '', cta: '', href: '', ids: [] },
    order: ['hero', 'cats', 'consult', 'offers', 'essentials', 'editorial', 'bestsellers', 'seasonal', 'sealband', 'trust', 'cards'],
    hidden: [],
    bestsellers: { title: 'من المتجر', ids: [] },
    offers: { on: false, title: 'عروض الأسبوع', items: [] },
    seasonal: { on: false, title: '', body: '', ids: [], snow: false, heroLine: '', giftIds: [], ribbon: false, theme: false },
};

export const mergeContent = (row: Record<string, unknown>): Content => {
    const next: Content = { ...DEFAULTS };
    if (Array.isArray(row.cats)) {
        const list = (row.cats as unknown[])
            .map((c) => (c && typeof c === 'object' ? (c as Cat) : null))
            .filter((c): c is Cat => Boolean(c && typeof c.id === 'string' && c.id.trim() && typeof c.label === 'string' && c.label.trim()))
            .map((c) => ({ id: c.id.trim(), label: c.label.trim() }));
        if (list.length > 0) next.cats = list;
    }
    if (row.hero && typeof row.hero === 'object') next.hero = { ...DEFAULTS.hero, ...(row.hero as HeroCopy) };
    if (Array.isArray(row.order)) next.order = (row.order as string[]).filter((k) => k in SECTION_LABEL);
    if (Array.isArray(row.hidden)) next.hidden = row.hidden as string[];
    if (row.bestsellers && typeof row.bestsellers === 'object') next.bestsellers = { ...DEFAULTS.bestsellers, ...(row.bestsellers as Content['bestsellers']) };
    if (row.offers && typeof row.offers === 'object') next.offers = { ...DEFAULTS.offers, ...(row.offers as Content['offers']) };
    if (row.seasonal && typeof row.seasonal === 'object') next.seasonal = { ...DEFAULTS.seasonal, ...(row.seasonal as Seasonal) };
    // every known section stays reachable even if the row forgot one, and a
    // section added after the row was saved lands where it belongs, not at the end
    const known = Object.keys(SECTION_LABEL);
    const order = next.order.filter((k) => known.includes(k));
    known.forEach((k) => {
        if (order.includes(k)) return;
        const at = DEFAULTS.order.indexOf(k);
        let pos = order.length;
        for (let i = at - 1; i >= 0; i--) {
            const found = order.indexOf(DEFAULTS.order[i]);
            if (found >= 0) {
                pos = found + 1;
                break;
            }
        }
        order.splice(pos, 0, k);
    });
    next.order = order;
    return next;
};

let cache: { at: number; data: Content } | null = null;

/* بعد أي حفظ من اللوحة: المتجر يقرا من السيرفر تاني بدل ما يفضل على نسخة قديمة */
export function clearContentCache() {
    cache = null;
}

export async function loadContent(): Promise<Content> {
    if (cache && Date.now() - cache.at < 60_000) return cache.data;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 2500);
    try {
        const res = await fetch(`${URL}/rest/v1/site_content?select=key,value`, { headers: { apikey: KEY }, signal: ctl.signal });
        if (!res.ok) throw new Error(String(res.status));
        const rows = (await res.json()) as { key: string; value: unknown }[];
        const flat: Record<string, unknown> = {};
        rows.forEach((r) => {
            flat[r.key] = r.value;
        });
        const data = mergeContent(flat);
        cache = { at: Date.now(), data };
        return data;
    } catch {
        cache = { at: Date.now(), data: DEFAULTS };
        return DEFAULTS;
    } finally {
        clearTimeout(timer);
    }
}

export function useContent(): Content {
    const [content, setContent] = useState<Content>(cache?.data ?? DEFAULTS);
    useEffect(() => {
        let live = true;
        loadContent().then((c) => {
            if (live) setContent(c);
        });
        return () => {
            live = false;
        };
    }, []);
    return content;
}
