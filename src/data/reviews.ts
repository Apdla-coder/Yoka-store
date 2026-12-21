/* تقييمات المنتجات: جدول واحد في Supabase، وقراءة واحدة عند التحميل.
   لو الجدول مش موجود أو القراءة فشلت، المتجر بيكمل عادي من غير نجوم. */

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';

export type Review = {
    id: number;
    product_id: string;
    name: string;
    stars: number;
    body: string;
    created_at: string;
};

export type Score = { avg: number; count: number };

let cache: { at: number; rows: Review[] } | null = null;
let inflight: Promise<Review[]> | null = null;

export async function loadReviews(): Promise<Review[]> {
    if (cache && Date.now() - cache.at < 120_000) return cache.rows;
    if (inflight) return inflight;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 3000);
    inflight = (async () => {
        try {
            const res = await fetch(`${URL}/rest/v1/reviews?select=id,product_id,name,stars,body,created_at&published=eq.true&order=created_at.desc&limit=400`, {
                headers: { apikey: KEY },
                signal: ctl.signal,
            });
            if (!res.ok) throw new Error(String(res.status));
            const rows = (await res.json()) as Review[];
            const clean = rows
                .filter((r) => r && typeof r.product_id === 'string' && typeof r.stars === 'number')
                .map((r) => ({ ...r, stars: Math.max(1, Math.min(5, Math.round(r.stars))) }));
            cache = { at: Date.now(), rows: clean };
            return clean;
        } catch {
            cache = { at: Date.now(), rows: [] };
            return [];
        } finally {
            clearTimeout(timer);
            inflight = null;
        }
    })();
    return inflight;
}

export function scores(rows: Review[]): Map<string, Score> {
    const map = new Map<string, Score>();
    rows.forEach((r) => {
        const was = map.get(r.product_id);
        if (was) {
            const count = was.count + 1;
            map.set(r.product_id, { count, avg: (was.avg * was.count + r.stars) / count });
        } else {
            map.set(r.product_id, { count: 1, avg: r.stars });
        }
    });
    return map;
}

export const forProduct = (rows: Review[], id: string) => rows.filter((r) => r.product_id === id);
