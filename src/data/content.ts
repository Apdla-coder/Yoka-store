import { DOC_DEFAULTS } from './docs';
/* محتوى الصفحات: صف واحد لكل قسم في جدول site_content، والمتجر بيقراه وقت
   التحميل. كل قسم ليه افتراضي هنا، فلو الصف مش موجود أو القراءة فشلت المتجر
   بيرجع للشكل اللي هو عليه دلوقتي. */

import { useEffect, useState } from 'react';

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';

export type Cat = { id: string; label: string };
export type DocSection = { h?: string; p?: string[]; list?: string[] };
export type Doc = { slug: string; title: string; lede: string; sections: DocSection[] };
export type Texts = {
    social: { t: string; u: string }[];
    trust: [string, string][];
    cards: { t: string; s: string }[];
    footline: string;
    demo: string;
};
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

/* طرق الدفع: الدفع عند الاستلام مالوش رقم، والتحويل محتاج رقم مظبوط عشان يظهر */
export type Pay = {
    cod: boolean;
    instapay: { on: boolean; handle: string; holder: string; link: string };
    wallet: { on: boolean; number: string; holder: string };
};

export type Content = {
    cats: Cat[];
    pay: Pay;
    docs: Record<string, Doc>;
    texts: Texts;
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
    docs: DOC_DEFAULTS,
    pay: { cod: true, instapay: { on: false, handle: '', holder: '', link: '' }, wallet: { on: false, number: '', holder: '' } },
    texts: {
        social: [],
        trust: [
            ['شحن لكل المحافظات', 'للعنوان اللي تكتبه'],
            ['الدفع عند الاستلام', 'مفيش دفع أونلاين'],
            ['منتجات مختارة', 'بأسعار مكتوبة'],
            ['استبدال لو فيه مشكلة', 'كلّمنا عليه'],
        ],
        cards: [
            { t: 'من نحن؟', s: 'مستحضرات تجميل مختارة بعناية.' },
            { t: 'الشحن والتوصيل', s: 'بنشحن لكل المحافظات، والدفع عند الاستلام.' },
            { t: 'الأسئلة الشائعة', s: 'الدفع، الاستبدال، وكل حاجة بتتسأل قبل الشراء.' },
        ],
        footline: 'مستحضرات تجميل مختارة، بأسعار مكتوبة وشحن واضح.',
        demo: 'نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة',
    },
    hero: { kicker: '', title: '', sub: '', cta: '', href: '', ids: [] },
    order: ['hero', 'cats', 'consult', 'offers', 'essentials', 'editorial', 'bestsellers', 'seasonal', 'sealband', 'trust', 'cards'],
    hidden: [],
    bestsellers: { title: 'من المتجر', ids: [] },
    offers: { on: false, title: 'عروض الأسبوع', items: [] },
    seasonal: { on: false, title: '', body: '', ids: [], snow: false, heroLine: '', giftIds: [], ribbon: false, theme: false },
};

/* طريقة الدفع تظهر للعميل بس لو مفتوحة ورقمها مظبوط */
export function payReady(p: Pay) {
    return {
        cod: p.cod === true,
        instapay: p.instapay.on === true && p.instapay.handle.trim().length >= 4,
        wallet: p.wallet.on === true && p.wallet.number.replace(/\D/g, '').length >= 10,
    };
}

export const mergeContent = (row: Record<string, unknown>): Content => {
    const next: Content = { ...DEFAULTS };
    if (row.docs && typeof row.docs === 'object') {
        const incoming = row.docs as Record<string, unknown>;
        const nextDocs: Record<string, Doc> = { ...DEFAULTS.docs };
        Object.keys(DEFAULTS.docs).forEach((slug) => {
            const d = incoming[slug];
            if (!d || typeof d !== 'object') return;
            const doc = d as Partial<Doc>;
            nextDocs[slug] = {
                slug,
                title: typeof doc.title === 'string' && doc.title.trim() ? doc.title : DEFAULTS.docs[slug].title,
                lede: typeof doc.lede === 'string' ? doc.lede : DEFAULTS.docs[slug].lede,
                sections: Array.isArray(doc.sections)
                    ? doc.sections
                          .map((s) => (s && typeof s === 'object' ? (s as DocSection) : null))
                          .filter((s): s is DocSection => Boolean(s))
                          .map((s) => ({
                              h: typeof s.h === 'string' ? s.h : undefined,
                              p: Array.isArray(s.p) ? s.p.filter((x) => typeof x === 'string') : undefined,
                              list: Array.isArray(s.list) ? s.list.filter((x) => typeof x === 'string') : undefined,
                          }))
                    : DEFAULTS.docs[slug].sections,
            };
        });
        next.docs = nextDocs;
    }
    if (row.texts && typeof row.texts === 'object') {
        const t = row.texts as Partial<Texts>;
        next.texts = {
            social: Array.isArray(t.social)
                ? (t.social as { t: string; u: string }[]).filter((x) => x && typeof x.t === 'string' && typeof x.u === 'string' && x.u.trim())
                : DEFAULTS.texts.social,
            trust: Array.isArray(t.trust) && t.trust.length > 0 ? (t.trust as [string, string][]) : DEFAULTS.texts.trust,
            cards: Array.isArray(t.cards) && t.cards.length > 0 ? (t.cards as { t: string; s: string }[]) : DEFAULTS.texts.cards,
            footline: typeof t.footline === 'string' ? t.footline : DEFAULTS.texts.footline,
            demo: typeof t.demo === 'string' ? t.demo : DEFAULTS.texts.demo,
        };
    }
    if (Array.isArray(row.cats)) {
        const list = (row.cats as unknown[])
            .map((c) => (c && typeof c === 'object' ? (c as Cat) : null))
            .filter((c): c is Cat => Boolean(c && typeof c.id === 'string' && c.id.trim() && typeof c.label === 'string' && c.label.trim()))
            .map((c) => ({ id: c.id.trim(), label: c.label.trim() }));
        if (list.length > 0) next.cats = list;
    }
    if (row.pay && typeof row.pay === 'object') {
        const p = row.pay as Partial<Pay>;
        const str = (v: unknown) => (typeof v === 'string' ? v : '');
        const on = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
        next.pay = {
            cod: on(p.cod, DEFAULTS.pay.cod),
            instapay: {
                on: on(p.instapay?.on, false),
                handle: str(p.instapay?.handle),
                holder: str(p.instapay?.holder),
                link: str(p.instapay?.link),
            },
            wallet: {
                on: on(p.wallet?.on, false),
                number: str(p.wallet?.number),
                holder: str(p.wallet?.holder),
            },
        };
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
