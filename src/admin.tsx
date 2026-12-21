/* لوحة إدارة YOKA STORE: المكان الوحيد اللي المتجر بيتدار منه.
   كل قراءة وكتابة بتمر على Supabase بهوية المستخدم المسجّل، والزائر العادي
   ما بيشوفش منها حاجة. لو الجلسة خلصت، الصفحة بترجّع لشاشة الدخول بهدوء. */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from './kit';
import { money } from './data';
import { pdpRenders } from './data/products';
import { clearContentCache, mergeContent } from './data/content';
import { DEFAULTS, SECTION_LABEL, type Cat, type Content, type Doc } from './data/content';
import { DOC_SLUGS } from './pages';
import { getCategories, getFeatured } from './data/index';
import { PAY_LABEL, PAY_STATUS_LABEL, readPay, withPayStatus, type PayStatus } from './data/pay';

const URL = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const BUCKET = 'product-images';
const VIDEO_BUCKET = 'product-video';
const SESSION = 'yoka:admin';

type Session = { token: string; refresh: string; email: string; at: number };

type Row = {
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    image: string;
    stock: number;
    sort: number;
    active: boolean;
    compare_at?: number | null;
    badge?: string | null;
    features?: { label: string; value: string }[] | null;
    media?: MediaRow[] | null;
    variants?: { label: string; price?: number | null; stock?: number | null }[] | null;
};

type MediaRow = { t: 'image' | 'video'; url: string; poster?: string };

/* الصف في الداتابيز بيتخزن مختصر (t/u/p)؛ بنفكّه لشكل واحد للوحة */
function normMedia(raw: unknown): MediaRow[] {
    if (!Array.isArray(raw)) return [];
    const out: MediaRow[] = [];
    raw.forEach((x) => {
        if (!x || typeof x !== 'object') return;
        const o = x as { t?: unknown; u?: unknown; url?: unknown; p?: unknown; poster?: unknown };
        const url = typeof o.url === 'string' ? o.url : typeof o.u === 'string' ? o.u : '';
        if (!url) return;
        const poster = typeof o.poster === 'string' ? o.poster : typeof o.p === 'string' ? o.p : undefined;
        out.push(o.t === 'video' ? { t: 'video', url, poster } : { t: 'image', url });
    });
    return out;
}

type OrderRow = {
    id: string;
    created_at: string;
    customer_name: string;
    phone: string;
    address: string;
    city: string;
    notes: string;
    subtotal: number;
    shipping: number;
    total: number;
    status: string;
};

type ItemRow = { id: number; order_id: string; product_id: string; name: string; price: number; qty: number; variant: string };

const STATUS: { id: string; label: string }[] = [
    { id: 'new', label: 'جديد' },
    { id: 'confirmed', label: 'مؤكد' },
    { id: 'shipped', label: 'اتشحن' },
    { id: 'delivered', label: 'اتسلّم' },
    { id: 'cancelled', label: 'ملغي' },
];

/* مقارنة قيم jsonb: الترتيب مش مضمون، فبنرتّب المفاتيح قبل المقارنة */
const norm = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(norm);
    if (v && typeof v === 'object') {
        const src = v as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        Object.keys(src)
            .sort()
            .forEach((k) => {
                out[k] = norm(src[k]);
            });
        return out;
    }
    return v;
};

const readSession = (): Session | null => {
    try {
        const raw = sessionStorage.getItem(SESSION);
        return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
        return null;
    }
};

const saveSession = (s: Session | null) => {
    try {
        if (s) sessionStorage.setItem(SESSION, JSON.stringify(s));
        else sessionStorage.removeItem(SESSION);
    } catch {}
};

async function signIn(email: string, password: string): Promise<Session> {
    const res = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
        const msg = String(data?.error_description || data?.msg || data?.error || '');
        throw new Error(/invalid/i.test(msg) ? 'الإيميل أو كلمة السر غلط' : msg || 'مش عارفة أدخّلك دلوقتي');
    }
    return { token: data.access_token, refresh: data.refresh_token, email, at: Date.now() };
}

/* التوكن بيعيش ساعة. لو خلص بنجدده بالـrefresh token بدل ما نطرد صاحب اللوحة. */
async function refreshSession(s: Session): Promise<Session> {
    const res = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: s.refresh }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) throw new Error('الجلسة خلصت، سجّلي الدخول تاني');
    return { token: data.access_token as string, refresh: (data.refresh_token as string) || s.refresh, email: s.email, at: Date.now() };
}

function useApi(session: Session | null, onExpire: () => void, onSession: (s: Session) => void) {
    return useCallback(
        async (path: string, init: RequestInit = {}) => {
            if (!session) throw new Error('no session');
            const headers: Record<string, string> = {
                apikey: KEY,
                Authorization: `Bearer ${session.token}`,
                ...(init.headers as Record<string, string> | undefined),
            };
            let live = session;
            if (Date.now() - session.at > 50 * 60 * 1000) {
                try {
                    live = await refreshSession(session);
                    onSession(live);
                } catch {
                    /* لو التجديد فشل، الطلب نفسه هيقول إن الجلسة خلصت */
                }
            }
            const call = (token: string) =>
                fetch(`${URL}${path}`, { ...init, headers: { ...headers, Authorization: `Bearer ${token}` } });
            let res = await call(live.token);
            if (res.status === 401) {
                /* PostgREST بيستخدم 401 للاتنين: توكن خلص، أو RLS رافض.
                   لازم نفرق، وإلا أي رفض صلاحيات بيطرد من اللوحة بدل ما يقول السبب. */
                let body: { code?: string; message?: string; hint?: string } | null = null;
                try {
                    body = (await res.clone().json()) as { code?: string; message?: string; hint?: string };
                } catch {}
                const text = String(body?.message || body?.hint || '');
                const stale = body?.code === 'PGRST301' || /jwt|expired|invalid claim/i.test(text);
                if (stale) {
                    const fresh = await refreshSession(live);
                    onSession(fresh);
                    res = await call(fresh.token);
                    if (res.status === 401) {
                        onExpire();
                        throw new Error('الجلسة خلصت، سجّلي الدخول تاني');
                    }
                } else if (/row-level security|permission denied/i.test(text)) {
                    throw new Error('الحساب اللي داخل مش مسموح له يكتب. اتأكد إنه متسجل أدمن في جدول admins.');
                } else {
                    throw new Error(text || 'الطلب اترفض (' + res.status + ')');
                }
            }
            if (!res.ok) {
                let msg = String(res.status);
                try {
                    const body = await res.json();
                    msg = body.message || body.hint || msg;
                } catch {}
                throw new Error(msg);
            }
            return res;
        },
        [session, onExpire, onSession],
    );
}

/* لو تاب وقع في الرسم، بنقول للمستخدم إن التاب ده فيه مشكلة بدل شاشة بيضا */
class TabBoundary extends React.Component<{ children: React.ReactNode }, { err: string | null }> {
    state: { err: string | null } = { err: null };
    static getDerivedStateFromError(e: Error) {
        return { err: e?.message || 'حصلت مشكلة' };
    }
    render() {
        if (this.state.err) {
            return (
                <p className="rk-adm-err">
                    التاب ده وقف: {this.state.err}. جرّب تحدّث الصفحة، ولو فضل كده ابعتلي الرسالة دي.
                </p>
            );
        }
        return this.props.children;
    }
}

export function AdminPage() {
    const [session, setSession] = useState<Session | null>(() => readSession());
    const [tab, setTab] = useState<'products' | 'orders' | 'content' | 'cats'>('products');
    const [cats, setCats] = useState<Cat[]>(DEFAULTS.cats);
    const [rows, setRows] = useState<Row[]>([]);
    const [orders, setOrders] = useState<OrderRow[]>([]);
    const [items, setItems] = useState<ItemRow[]>([]);
    const [open, setOpen] = useState<OrderRow | null>(null);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    const [err, setErr] = useState<string | null>(null);
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [authErr, setAuthErr] = useState<string | null>(null);

    const drop = useCallback(() => {
        saveSession(null);
        setSession(null);
        setAuthErr('الجلسة خلصت، سجّلي الدخول تاني');
    }, []);
    const keep = useCallback((s: Session) => setSession(s), []);
    const api = useApi(session, drop, keep);

    const loadProducts = useCallback(async () => {
        if (!session) return;
        const res = await api('/rest/v1/products?select=*&order=sort.asc');
        const list = (await res.json()) as Row[];
        setRows(list.map((r) => ({ ...r, media: normMedia(r.media) })));
    }, [api, session]);

    const loadOrders = useCallback(async () => {
        if (!session) return;
        const o = await api('/rest/v1/orders?select=*&order=created_at.desc&limit=100');
        const list = (await o.json()) as OrderRow[];
        setOrders(list);
        if (list.length > 0) {
            const it = await api(`/rest/v1/order_items?select=*&order_id=in.(${list.map((x) => x.id).join(',')})`);
            setItems((await it.json()) as ItemRow[]);
        } else {
            setItems([]);
        }
    }, [api, session]);

    const loadCats = useCallback(async () => {
        if (!session) return;
        const res = await api('/rest/v1/site_content?select=key,value&key=eq.cats');
        const rows2 = (await res.json()) as { key: string; value: unknown }[];
        const v = rows2[0]?.value;
        if (Array.isArray(v)) {
            const list = (v as unknown[])
                .map((c) => (c && typeof c === 'object' ? (c as Cat) : null))
                .filter((c): c is Cat => Boolean(c && typeof c.id === 'string' && typeof c.label === 'string'));
            if (list.length > 0) setCats(list);
        }
    }, [api, session]);

    useEffect(() => {
        if (!session) return;
        setErr(null);
        /* الفئات محتاجة المنتجات عشان تعرف كل فئة فيها كام منتج */
        (tab === 'orders' ? loadOrders() : loadProducts()).catch((e: Error) => setErr(e.message));
        if (tab === 'cats') loadCats().catch((e: Error) => setErr(e.message));
    }, [session, tab, loadProducts, loadOrders, loadCats]);

    const login = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthErr(null);
        setBusy(true);
        try {
            const s = await signIn(email.trim(), pass);
            saveSession(s);
            setSession(s);
            setPass('');
        } catch (e) {
            setAuthErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    if (!session) {
        return (
            <main className="rk-adm rk-adm-login" dir="rtl">
                <div className="rk-adm-card">
                    <span className="rk-adm-kick">YOKA STORE</span>
                    <h1>لوحة الإدارة</h1>
                    <p>الدخول بحساب المتجر. كل حاجة هنا بتتكتب في الداتابيز على طول.</p>
                    <form onSubmit={login}>
                        <label>
                            <span>الإيميل</span>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
                        </label>
                        <label>
                            <span>كلمة السر</span>
                            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required autoComplete="current-password" />
                        </label>
                        {authErr && <p className="rk-adm-err">{authErr}</p>}
                        <button type="submit" className="rk-adm-primary" disabled={busy}>
                            {busy ? 'بيدخل…' : 'دخول'}
                        </button>
                    </form>
                    <Link to="/" className="rk-adm-back">
                        → رجوع للمتجر
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="rk-adm" dir="rtl">
            <header className="rk-adm-top">
                <div>
                    <span className="rk-adm-kick">YOKA STORE</span>
                    <h1>لوحة الإدارة</h1>
                </div>
                <div className="rk-adm-who">
                    <span>{session.email}</span>
                    <button type="button" onClick={drop}>
                        خروج
                    </button>
                </div>
            </header>

            <nav className="rk-adm-tabs">
                <button type="button" data-on={tab === 'products' ? '1' : '0'} onClick={() => setTab('products')}>
                    المنتجات
                </button>
                <button type="button" data-on={tab === 'cats' ? '1' : '0'} onClick={() => setTab('cats')}>
                    الفئات
                </button>
                <button type="button" data-on={tab === 'orders' ? '1' : '0'} onClick={() => setTab('orders')}>
                    الأوردرات
                </button>
                <button type="button" data-on={tab === 'content' ? '1' : '0'} onClick={() => setTab('content')}>
                    المحتوى
                </button>
            </nav>

            {(note || err) && (
                <div className={'rk-adm-toast' + (err ? ' is-err' : '')} role="status" aria-live="polite">
                    {err || note}
                    {err ? (
                        <button type="button" className="rk-adm-toastx" onClick={() => setErr(null)} aria-label="اقفل التنبيه">
                            ×
                        </button>
                    ) : null}
                </div>
            )}

            <TabBoundary key={tab}>
            {tab === 'content' ? (
                <ContentTab api={api} setNote={setNote} setErr={setErr} />
            ) : tab === 'cats' ? (
                <CategoriesTab cats={cats} rows={rows} api={api} onSaved={setCats} setNote={setNote} setErr={setErr} />
            ) : tab === 'products' ? (
                <ProductsTab rows={rows} cats={cats} api={api} reload={loadProducts} setNote={setNote} setErr={setErr} />
            ) : (
                <OrdersTab
                    orders={orders}
                    items={items}
                    open={open}
                    setOpen={setOpen}
                    api={api}
                    reload={loadOrders}
                    setNote={setNote}
                    setErr={setErr}
                />
            )}
            </TabBoundary>
        </main>
    );
}

/* ---------- products ---------- */

type Editor = Partial<Row> & { id: string };

function ProductsTab({
    rows,
    cats,
    api,
    reload,
    setNote,
    setErr,
}: {
    rows: Row[];
    cats: Cat[];
    api: (path: string, init?: RequestInit) => Promise<Response>;
    reload: () => Promise<void>;
    setNote: (s: string | null) => void;
    setErr: (s: string | null) => void;
}) {
    const [edit, setEdit] = useState<Editor | null>(null);
    const [busy, setBusy] = useState(false);
    const [q, setQ] = useState('');
    const file = useRef<HTMLInputElement | null>(null);
    const imgPick = useRef<HTMLInputElement | null>(null);
    const vidPick = useRef<HTMLInputElement | null>(null);

    const blank = (): Editor => ({ id: '', name: '', category: cats[0]?.id || 'skincare', price: 0, description: '', image: '', stock: 0, sort: rows.length + 1, active: true, variants: [] });

    /* عمود variants بيتضاف بأمر SQL مرة واحدة. لو مش موجود في الجدول، الطلب
       بيرجع خطأ، فبنخفي محرر المقاسات بدل ما الحفظ يفشل. */
    const [hasVariants, setHasVariants] = useState<boolean | null>(null);
    useEffect(() => {
        let alive = true;
        api('/rest/v1/products?select=id,variants&limit=1')
            .then((r) => {
                if (alive) setHasVariants(r.ok);
            })
            .catch(() => {
                if (alive) setHasVariants(false);
            });
        return () => {
            alive = false;
        };
    }, []);

    const shown = useMemo(() => {
        const needle = q.trim().toLowerCase();
        if (!needle) return rows;
        return rows.filter((r) => (r.name + ' ' + r.id + ' ' + (cats.find((c) => c.id === r.category)?.label || '')).toLowerCase().includes(needle));
    }, [rows, q, cats]);

    const save = async () => {
        if (!edit) return;
        setErr(null);
        setBusy(true);
        try {
            const body = {
                id: edit.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''),
                name: (edit.name || '').trim(),
                category: edit.category || 'skincare',
                price: Number(edit.price) || 0,
                description: (edit.description || '').trim(),
                image: (edit.image || '').trim(),
                stock: Number(edit.stock) || 0,
                sort: Number(edit.sort) || 0,
                active: edit.active !== false,
                compare_at: edit.compare_at ? Number(edit.compare_at) : null,
                badge: (edit.badge || '').trim() || null,
                features: (edit.features || []).filter((f) => f.label || f.value),
                media: (edit.media || []).map((m) => (m.t === 'video' ? { t: 'video', u: m.url, p: m.poster } : { t: 'image', u: m.url })),
            };
            const cover = (edit.media || []).find((m) => m.t === 'image');
            if (cover) body.image = cover.url;
            if (hasVariants) {
                (body as Record<string, unknown>).variants = (edit.variants || [])
                    .filter((v) => (v.label || '').trim())
                    .map((v) => ({
                        label: v.label.trim(),
                        price: typeof v.price === 'number' && v.price > 0 ? v.price : null,
                        stock: typeof v.stock === 'number' ? v.stock : null,
                    }));
            }
            if (!body.id || !body.name || body.price <= 0) throw new Error('لازم ID واسم وسعر أكبر من صفر');
            const exists = rows.some((r) => r.id === body.id);
            /* return=representation عشان نعرف إن الصف اتكتب فعلاً، مش بس إن الطلب عدّى */
            const res = await api(exists ? `/rest/v1/products?id=eq.${encodeURIComponent(body.id)}&select=id` : '/rest/v1/products?select=id', {
                method: exists ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
                body: JSON.stringify(body),
            });
            const wrote = (await res.json()) as { id: string }[];
            if (!Array.isArray(wrote) || wrote.length === 0) throw new Error('التعديل ماوصلش للسيرفر. جرّب تاني.');
            await reload();
            setEdit(null);
            setNote(exists ? 'اتحفظت التعديلات' : 'اتضاف المنتج');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const upload = async (f: File) => {
        if (!edit) return;
        setErr(null);
        setBusy(true);
        try {
            const ext = (f.name.split('.').pop() || 'jpg').toLowerCase();
            const path = `${(edit.id || 'product').toLowerCase()}-${Date.now()}.${ext}`;
            const res = await api(`/storage/v1/object/${BUCKET}/${path}`, {
                method: 'POST',
                headers: { 'Content-Type': f.type || 'image/jpeg', 'x-upsert': 'true' },
                body: f,
            });
            if (!res.ok) throw new Error('الصورة ما اترفعتش');
            setEdit({ ...edit, image: `${URL}/storage/v1/object/public/${BUCKET}/${path}` });
            setNote('اترفعت الصورة');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    /* صورة غلاف للفيديو: بناخد أول لقطة منه ونرفعها كصورة، عشان الجاليري
       يبان فيه صورة قبل التشغيل بدل مربع أسود. لو فشلت، بنكمل من غيرها. */
    const posterFor = async (f: File, slug: string): Promise<string | undefined> => {
        try {
            const src = URL.createObjectURL(f);
            const v = document.createElement('video');
            v.src = src;
            v.muted = true;
            v.playsInline = true;
            v.preload = 'auto';
            await new Promise((ok, no) => {
                v.onloadeddata = ok;
                v.onerror = no;
            });
            v.currentTime = 0.1;
            await new Promise((ok) => {
                v.onseeked = ok;
            });
            const w = 720;
            const h = v.videoHeight ? Math.round((v.videoHeight / v.videoWidth) * w) : w;
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            if (!ctx) return undefined;
            ctx.drawImage(v, 0, 0, w, h);
            const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
            URL.revokeObjectURL(src);
            if (!blob) return undefined;
            const path = `${slug}-poster-${Date.now()}.jpg`;
            const up = await api(`/storage/v1/object/${BUCKET}/${path}`, {
                method: 'POST',
                headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' },
                body: blob,
            });
            if (!up.ok) return undefined;
            return `${URL}/storage/v1/object/public/${BUCKET}/${path}`;
        } catch {
            return undefined;
        }
    };

    /* رفع عنصر ميديا: الصور على الباكت القديم، والفيديو على باكت الفيديو.
       أي فشل بيظهر برسالة السيرفر نفسه عشان نعرف السبب بالظبط. */
    const uploadMedia = async (files: FileList | null, kind: 'image' | 'video') => {
        if (!edit || !files || files.length === 0) return;
        setErr(null);
        setBusy(true);
        try {
            const bucket = kind === 'video' ? VIDEO_BUCKET : BUCKET;
            const list = [...(edit.media || [])];
            const picked = Array.from(files).slice(0, kind === 'video' ? 1 : 5);
            for (const f of picked) {
                if (kind === 'image' && list.filter((m) => m.t === 'image').length >= 5) break;
                if (kind === 'video' && list.some((m) => m.t === 'video')) break;
                const ext = (f.name.split('.').pop() || (kind === 'video' ? 'mp4' : 'jpg')).toLowerCase();
                const path = `${(edit.id || 'product').toLowerCase()}-${kind}-${Date.now()}-${list.length}.${ext}`;
                const res = await api(`/storage/v1/object/${bucket}/${path}`, {
                    method: 'POST',
                    headers: { 'Content-Type': f.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'), 'x-upsert': 'true' },
                    body: f,
                });
                if (!res.ok) {
                    const body = await res.text().catch(() => '');
                    throw new Error(`الرفع فشل (${res.status}): ${body.slice(0, 180) || 'مفيش تفاصيل'}`);
                }
                const url = `${URL}/storage/v1/object/public/${bucket}/${path}`;
                if (kind === 'video') {
                    const poster = await posterFor(f, (edit.id || 'product').toLowerCase());
                    list.push(poster ? { t: kind, url, poster } : { t: kind, url });
                } else {
                    list.push({ t: kind, url });
                }
            }
            const firstImage = list.find((m) => m.t === 'image');
            setEdit({ ...edit, media: list, image: firstImage ? firstImage.url : edit.image });
            setNote(kind === 'video' ? 'اترفع الفيديو' : 'اترفعت الصورة');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const moveMedia = (i: number, d: -1 | 1) => {
        if (!edit) return;
        const list = [...(edit.media || [])];
        const j = i + d;
        if (i < 0 || j < 0 || j >= list.length) return;
        [list[i], list[j]] = [list[j], list[i]];
        const firstImage = list.find((m) => m.t === 'image');
        setEdit({ ...edit, media: list, image: firstImage ? firstImage.url : edit.image });
    };

    /* المسح بيشيل العنصر من المنتج بس؛ الملف بيفضل في التخزين لحد ما نمسحه من
       الداشبورد. أحسن من إننا نمسح ملف لسه مستخدم في منتج تاني. */
    const dropMedia = (i: number) => {
        if (!edit) return;
        const list = [...(edit.media || [])];
        list.splice(i, 1);
        const firstImage = list.find((m) => m.t === 'image');
        setEdit({ ...edit, media: list, image: firstImage ? firstImage.url : edit.image });
    };

    const toggleActive = async (r: Row) => {
        setErr(null);
        setBusy(true);
        try {
            const res = await api(`/rest/v1/products?id=eq.${encodeURIComponent(r.id)}&select=id,active`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
                body: JSON.stringify({ active: !r.active }),
            });
            const wrote = (await res.json()) as { id: string; active: boolean }[];
            if (!Array.isArray(wrote) || wrote.length === 0) throw new Error('ماوصلش للسيرفر. جرّب تاني.');
            await reload();
            setNote(r.active ? 'المنتج اتخبى من المتجر' : 'المنتج رجع ظاهر');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const remove = async (id: string) => {
        setErr(null);
        setBusy(true);
        try {
            await api(`/rest/v1/products?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
            await reload();
            setNote('اتمسح المنتج');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="rk-adm-pane">
            <div className="rk-adm-bar">
                <span>{shown.length} من {rows.length} منتجات</span>
                <input
                    className="rk-adm-search"
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="دوّر بالاسم أو الـID…"
                    aria-label="ابحث في المنتجات"
                />
                <button type="button" className="rk-adm-primary" onClick={() => setEdit(blank())}>
                    + منتج جديد
                </button>
            </div>

            {edit && (
                <div className="rk-adm-card rk-adm-form">
                    <h2>{rows.some((r) => r.id === edit.id) ? 'تعديل منتج' : 'منتج جديد'}</h2>
                    <div className="rk-adm-grid">
                        <label>
                            <span>ID (حروف إنجليزي)</span>
                            <input value={edit.id} onChange={(e) => setEdit({ ...edit, id: e.target.value })} disabled={rows.some((r) => r.id === edit.id)} />
                        </label>
                        <label>
                            <span>الاسم</span>
                            <input value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                        </label>
                        <label>
                            <span>السعر</span>
                            <input type="number" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} />
                        </label>
                        <label>
                            <span>المخزون</span>
                            <input type="number" value={edit.stock ?? 0} onChange={(e) => setEdit({ ...edit, stock: Number(e.target.value) })} />
                        </label>
                        <label>
                            <span>الصنف</span>
                            <select value={edit.category || 'skincare'} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>
                                {cats.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            <span>الترتيب</span>
                            <input type="number" value={edit.sort ?? 0} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} />
                        </label>
                        <label>
                            <span>سعر قبل الخصم</span>
                            <input type="number" value={edit.compare_at ?? ''} onChange={(e) => setEdit({ ...edit, compare_at: e.target.value === '' ? null : Number(e.target.value) })} />
                        </label>
                        <label>
                            <span>شارة (اختياري)</span>
                            <input value={edit.badge || ''} onChange={(e) => setEdit({ ...edit, badge: e.target.value })} />
                        </label>
                    </div>
                    {hasVariants ? (
                        <label className="rk-adm-wide">
                            <span>المقاسات — سطر لكل مقاس بالشكل: الاسم | السعر (سيبه فاضي = سعر المنتج) | المخزون</span>
                            <textarea
                                rows={3}
                                value={(edit.variants || [])
                                    .map((v) => `${v.label} | ${v.price ?? ''} | ${v.stock ?? ''}`)
                                    .join('\n')}
                                onChange={(e) =>
                                    setEdit({
                                        ...edit,
                                        variants: e.target.value
                                            .split('\n')
                                            .map((line) => {
                                                const [l, pr, st] = line.split('|');
                                                return {
                                                    label: (l || '').trim(),
                                                    price: (pr || '').trim() === '' ? null : Number((pr || '').trim()) || null,
                                                    stock: (st || '').trim() === '' ? null : Number((st || '').trim()) || 0,
                                                };
                                            })
                                            .filter((v) => v.label),
                                    })
                                }
                            />
                        </label>
                    ) : null}
                    <label className="rk-adm-wide">
                        <span>المواصفات — سطر لكل واحدة، بالشكل: الاسم | القيمة</span>
                        <textarea
                            rows={3}
                            value={(edit.features || []).map((f) => `${f.label} | ${f.value}`).join('\n')}
                            onChange={(e) =>
                                setEdit({
                                    ...edit,
                                    features: e.target.value
                                        .split('\n')
                                        .map((line) => {
                                            const [l, v] = line.split('|');
                                            return { label: (l || '').trim(), value: (v || '').trim() };
                                        })
                                        .filter((f) => f.label || f.value),
                                })
                            }
                        />
                    </label>
                    <label className="rk-adm-wide">
                        <span>الوصف</span>
                        <textarea rows={3} value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                    </label>
                    <h2 style={{ marginTop: 8 }}>صور وفيديو المنتج</h2>
                    <p>لحد ٥ صور + فيديو واحد. الترتيب اللي تحت هو ترتيب الجاليري في صفحة المنتج، وأول صورة هي غلاف المنتج في المتجر.</p>
                    {(edit.media || []).length > 0 && (
                        <div className="rk-adm-media">
                            {(edit.media || []).map((m, i) => (
                                <div className="rk-adm-mitem" key={m.url}>
                                    <div className="rk-adm-mpic">
                                        {m.t === 'image' ? (
                                            <img src={m.url} alt="" loading="lazy" />
                                        ) : m.poster ? (
                                            <img src={m.poster} alt="" loading="lazy" />
                                        ) : (
                                            <span className="rk-adm-mvid">▶ فيديو</span>
                                        )}
                                    </div>
                                    <div className="rk-adm-macts">
                                        <button type="button" onClick={() => moveMedia(i, -1)} disabled={busy || i === 0} aria-label="قدّم">
                                            ↑
                                        </button>
                                        <button type="button" onClick={() => moveMedia(i, 1)} disabled={busy || i === (edit.media || []).length - 1} aria-label="أخّر">
                                            ↓
                                        </button>
                                        <button type="button" className="rk-adm-danger" onClick={() => dropMedia(i)} disabled={busy}>
                                            مسح
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="rk-adm-madd">
                        <button type="button" onClick={() => imgPick.current?.click()} disabled={busy || (edit.media || []).filter((m) => m.t === 'image').length >= 5}>
                            + صورة
                        </button>
                        <button type="button" onClick={() => vidPick.current?.click()} disabled={busy || (edit.media || []).some((m) => m.t === 'video')}>
                            + فيديو
                        </button>
                        <span className="rk-adm-mcount">
                            {(edit.media || []).filter((m) => m.t === 'image').length} / ٥ صور
                            {(edit.media || []).some((m) => m.t === 'video') ? ' · فيديو واحد' : ''}
                        </span>
                        <input
                            ref={imgPick}
                            type="file"
                            accept="image/*"
                            multiple
                            hidden
                            onChange={(e) => {
                                void uploadMedia(e.target.files, 'image');
                                e.target.value = '';
                            }}
                        />
                        <input
                            ref={vidPick}
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            hidden
                            onChange={(e) => {
                                void uploadMedia(e.target.files, 'video');
                                e.target.value = '';
                            }}
                        />
                    </div>

                    <div className="rk-adm-img">
                        <div className="rk-adm-thumb">
                            {edit.image || pdpRenders[edit.id] ? <img src={edit.image || pdpRenders[edit.id]} alt="" /> : <span>مفيش صورة</span>}
                        </div>
                        <div>
                            <button type="button" onClick={() => file.current?.click()} disabled={busy}>
                                ارفع صورة الغلاف
                            </button>
                            <input
                                ref={file}
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) void upload(f);
                                }}
                            />
                            <label className="rk-adm-check">
                                <input type="checkbox" checked={edit.active !== false} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
                                <span>ظاهر في المتجر</span>
                            </label>
                        </div>
                    </div>
                    <div className="rk-adm-actions">
                        <button type="button" className="rk-adm-primary" onClick={save} disabled={busy}>
                            حفظ
                        </button>
                        <button type="button" onClick={() => setEdit(null)}>
                            إلغاء
                        </button>
                    </div>
                </div>
            )}

            <div className="rk-adm-list">
                {shown.map((r) => (
                    <article className="rk-adm-row" key={r.id} data-hidden={r.active ? '0' : '1'}>
                        <div className="rk-adm-thumb">{r.image || pdpRenders[r.id] ? <img src={r.image || pdpRenders[r.id]} alt={r.name} loading="lazy" /> : <span>—</span>}</div>
                        <div className="rk-adm-rowmain">
                            <b>{r.name}</b>
                            <span>
                                {money(r.price)} ج.م · مخزون {r.stock} · {cats.find((c) => c.id === r.category)?.label || r.category}
                                {r.active ? '' : ' · مخفي'}
                            </span>
                        </div>
                        <div className="rk-adm-rowacts">
                            <button type="button" onClick={() => setEdit(r)}>
                                تعديل
                            </button>
                            <button type="button" onClick={() => toggleActive(r)} disabled={busy}>
                                {r.active ? 'إخفاء' : 'إظهار'}
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setEdit({
                                        ...r,
                                        id: r.id + '-2',
                                        name: r.name + ' — نسخة',
                                        sort: rows.length + 1,
                                        image: r.image || '',
                                    })
                                }
                            >
                                نسخة
                            </button>
                            <button type="button" className="rk-adm-danger" onClick={() => remove(r.id)} disabled={busy}>
                                حذف
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

/* ---------- الفئات ---------- */

function CategoriesTab({
    cats,
    rows,
    api,
    onSaved,
    setNote,
    setErr,
}: {
    cats: Cat[];
    rows: Row[];
    api: (path: string, init?: RequestInit) => Promise<Response>;
    onSaved: (next: Cat[]) => void;
    setNote: (s: string | null) => void;
    setErr: (s: string | null) => void;
}) {
    const [list, setList] = useState<Cat[]>(cats);
    const [busy, setBusy] = useState(false);
    const [newId, setNewId] = useState('');
    const [newLabel, setNewLabel] = useState('');
    const [renaming, setRenaming] = useState<{ id: string; label: string } | null>(null);

    useEffect(() => setList(cats), [cats]);

    const used = (id: string) => rows.filter((r) => r.category === id).length;

    const save = async (next: Cat[], msg: string) => {
        setBusy(true);
        setErr(null);
        const stamp = new Date().toISOString();
        try {
            /* نفس نمط المحتوى: تحديث، ولو الصف مش موجود إضافة، وبعدها قراءة
               للتأكد إن اللي اتكتب على السيرفر هو اللي إحنا شايفينه */
            const patch = await api('/rest/v1/site_content?key=eq.cats&select=key,value', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
                body: JSON.stringify({ value: next, updated_at: stamp }),
            });
            const patched = (await patch.json()) as { key: string; value: unknown }[];
            if (patched.length === 0) {
                await api('/rest/v1/site_content', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                    body: JSON.stringify({ key: 'cats', value: next, updated_at: stamp }),
                });
            }
            const back = await api('/rest/v1/site_content?select=key,value&key=eq.cats');
            const got = (await back.json()) as { key: string; value: unknown }[];
            if (!got.length || JSON.stringify(norm(got[0].value)) !== JSON.stringify(norm(next))) {
                throw new Error('الطلب عدّى بس الفئات ما اتغيرتش على السيرفر. حدّث الصفحة وجرّب تاني.');
            }
            clearContentCache();
            onSaved(next);
            setList(next);
            setNote(msg);
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const move = (i: number, dir: -1 | 1) => {
        const j = i + dir;
        if (j < 0 || j >= list.length) return;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        void save(next, 'اتغيّر ترتيب الفئات');
    };

    const add = () => {
        const id = newId.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
        const label = newLabel.trim();
        if (!id || !label) {
            setErr('لازم ID بالإنجليزي واسم بالعربي');
            return;
        }
        if (list.some((c) => c.id === id)) {
            setErr('الـID ده موجود بالفعل');
            return;
        }
        void save([...list, { id, label }], 'اتضافت الفئة').then(() => {
            setNewId('');
            setNewLabel('');
        });
    };

    const remove = (id: string) => {
        if (used(id) > 0) {
            setErr(`الفئة دي فيها ${used(id)} منتج. انقلهم لفئة تانية الأول.`);
            return;
        }
        void save(
            list.filter((c) => c.id !== id),
            'اتمسحت الفئة',
        );
    };

    return (
        <section className="rk-adm-pane">
            <div className="rk-adm-bar">
                <span>{list.length} فئة · أول ٥ هما الأساسية اللي بتظهر فوق تحت الهيرو</span>
            </div>

            <div className="rk-adm-card rk-adm-form">
                <h2>فئة جديدة</h2>
                <div className="rk-adm-grid">
                    <label>
                        <span>ID (حروف إنجليزي)</span>
                        <input value={newId} onChange={(e) => setNewId(e.target.value)} placeholder="hair" />
                    </label>
                    <label>
                        <span>الاسم اللي يظهر للعميل</span>
                        <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="الشعر" />
                    </label>
                </div>
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={add} disabled={busy}>
                        إضافة
                    </button>
                </div>
            </div>

            <div className="rk-adm-list">
                {list.map((c, i) => (
                    <article className="rk-adm-row" key={c.id}>
                        <div className="rk-adm-rowmain">
                            <b>
                                {i < 5 ? <span className="rk-adm-flag">أساسية</span> : null}
                                {renaming?.id === c.id ? (
                                    <input
                                        className="rk-adm-search"
                                        value={renaming.label}
                                        autoFocus
                                        onChange={(e) => setRenaming({ id: c.id, label: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && renaming.label.trim()) {
                                                void save(
                                                    list.map((x) => (x.id === c.id ? { ...x, label: renaming.label.trim() } : x)),
                                                    'اتغيّر اسم الفئة',
                                                ).then(() => setRenaming(null));
                                            }
                                        }}
                                    />
                                ) : (
                                    c.label
                                )}
                            </b>
                            <span>
                                {c.id} · {used(c.id)} منتج
                            </span>
                        </div>
                        <div className="rk-adm-rowacts">
                            <button type="button" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="فوق">
                                ↑
                            </button>
                            <button type="button" onClick={() => move(i, 1)} disabled={busy || i === list.length - 1} aria-label="تحت">
                                ↓
                            </button>
                            {renaming?.id === c.id ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!renaming.label.trim()) return;
                                            void save(
                                                list.map((x) => (x.id === c.id ? { ...x, label: renaming.label.trim() } : x)),
                                                'اتغيّر اسم الفئة',
                                            ).then(() => setRenaming(null));
                                        }}
                                        disabled={busy}
                                    >
                                        حفظ
                                    </button>
                                    <button type="button" onClick={() => setRenaming(null)}>
                                        إلغاء
                                    </button>
                                </>
                            ) : (
                                <button type="button" onClick={() => setRenaming({ id: c.id, label: c.label })}>
                                    تعديل الاسم
                                </button>
                            )}
                            <button type="button" className="rk-adm-danger" onClick={() => remove(c.id)} disabled={busy}>
                                حذف
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

/* ---------- orders ---------- */

function OrdersTab({
    orders,
    items,
    open,
    setOpen,
    api,
    reload,
    setNote,
    setErr,
}: {
    orders: OrderRow[];
    items: ItemRow[];
    open: OrderRow | null;
    setOpen: (o: OrderRow | null) => void;
    api: (path: string, init?: RequestInit) => Promise<Response>;
    reload: () => Promise<void>;
    setNote: (s: string | null) => void;
    setErr: (s: string | null) => void;
}) {
    const [busy, setBusy] = useState(false);
    const [filter, setFilter] = useState<string>('all');
    const shown = useMemo(() => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)), [orders, filter]);
    const byOrder = useMemo(() => {
        const m = new Map<string, ItemRow[]>();
        items.forEach((i) => m.set(i.order_id, [...(m.get(i.order_id) || []), i]));
        return m;
    }, [items]);

    const setStatus = async (o: OrderRow, status: string) => {
        setErr(null);
        setBusy(true);
        try {
            await api(`/rest/v1/orders?id=eq.${o.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                body: JSON.stringify({ status }),
            });
            await reload();
            setNote('اتغيّرت حالة الأوردر');
            setOpen({ ...o, status });
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const payOf = (o: OrderRow) => readPay(o.notes);

    const setPayStatus = async (o: OrderRow, status: PayStatus) => {
        setErr(null);
        setBusy(true);
        const notes = withPayStatus(o.notes, status);
        try {
            await api(`/rest/v1/orders?id=eq.${o.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                body: JSON.stringify({ notes }),
            });
            await reload();
            setNote(status === 'paid' ? 'اتأكد التحويل' : 'التحويل رجع بانتظار التأكيد');
            setOpen({ ...o, notes });
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const remove = async (o: OrderRow) => {
        setErr(null);
        setBusy(true);
        try {
            await api(`/rest/v1/order_items?order_id=eq.${o.id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
            await api(`/rest/v1/orders?id=eq.${o.id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
            await reload();
            setOpen(null);
            setNote('اتمسح الأوردر');
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="rk-adm-pane">
            <div className="rk-adm-bar">
                <span>{shown.length} من {orders.length} أوردر</span>
            </div>

            <div className="rk-adm-filters">
                <button type="button" data-on={filter === 'all' ? '1' : '0'} onClick={() => setFilter('all')}>
                    الكل
                </button>
                {STATUS.map((st) => (
                    <button key={st.id} type="button" data-on={filter === st.id ? '1' : '0'} onClick={() => setFilter(st.id)}>
                        {st.label}
                    </button>
                ))}
            </div>

            {orders.length === 0 && <p className="rk-adm-empty">مفيش أوردرات لسه.</p>}

            <div className="rk-adm-list">
                {shown.map((o) => (
                    <article className="rk-adm-row rk-adm-order" key={o.id}>
                        <div className="rk-adm-rowmain">
                            <b>{o.customer_name}</b>
                            <span>
                                {o.phone} · {o.city} · {money(o.total)} ج.م
                            </span>
                            <span className="rk-adm-when">{new Date(o.created_at).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                        <div className="rk-adm-rowacts">
                            <span className="rk-adm-status" data-s={o.status}>
                                {STATUS.find((s) => s.id === o.status)?.label || o.status}
                            </span>
                            {payOf(o).method !== 'cod' && (
                                <span className="rk-adm-pay" data-s={payOf(o).status}>
                                    {PAY_LABEL[payOf(o).method]}
                                    {payOf(o).status === 'pending' ? ' · بانتظار التأكيد' : payOf(o).status === 'paid' ? ' · اتأكد' : ''}
                                </span>
                            )}
                            <button type="button" onClick={() => setOpen(open?.id === o.id ? null : o)}>
                                {open?.id === o.id ? 'إغلاق' : 'تفاصيل'}
                            </button>
                        </div>
                        {open?.id === o.id && (
                            <div className="rk-adm-detail">
                                <p className="rk-adm-addr">{o.address}</p>
                                {payOf(o).note && <p className="rk-adm-addr">ملاحظات: {payOf(o).note}</p>}
                                <div className="rk-adm-paybox">
                                    <div className="rk-adm-payrow">
                                        <span>طريقة الدفع</span>
                                        <b>{PAY_LABEL[payOf(o).method]}</b>
                                    </div>
                                    {payOf(o).method !== 'cod' && (
                                        <>
                                            <div className="rk-adm-payrow">
                                                <span>رقم العملية</span>
                                                <b dir="ltr">{payOf(o).ref || '—'}</b>
                                            </div>
                                            <div className="rk-adm-payrow">
                                                <span>حالة التحويل</span>
                                                <b>{PAY_STATUS_LABEL[payOf(o).status]}</b>
                                            </div>
                                            <div className="rk-adm-statusrow">
                                                <button type="button" data-on={payOf(o).status === 'paid' ? '1' : '0'} onClick={() => setPayStatus(o, 'paid')} disabled={busy}>
                                                    اتأكد التحويل
                                                </button>
                                                <button type="button" data-on={payOf(o).status === 'pending' ? '1' : '0'} onClick={() => setPayStatus(o, 'pending')} disabled={busy}>
                                                    لسه ما اتأكدش
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <ul className="rk-adm-items">
                                    {(byOrder.get(o.id) || []).map((i) => (
                                        <li key={i.id}>
                                            <span>{i.name}</span>
                                            <span>
                                                {i.qty} × {money(i.price)} ج.م
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="rk-adm-statusrow">
                                    {STATUS.map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            data-on={o.status === s.id ? '1' : '0'}
                                            onClick={() => setStatus(o, s.id)}
                                            disabled={busy}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                                <button type="button" className="rk-adm-danger" onClick={() => remove(o)} disabled={busy}>
                                    امسح الأوردر
                                </button>
                            </div>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}


/* منتقي منتجات واحد للكل: اللي مختار بيظهر بترتيبه، وفوق وتحت وزرار شيل،
   وتحته الباقي لإضافته. */
function Picker({
    ids,
    names,
    onChange,
}: {
    ids: string[];
    names: { id: string; name: string }[];
    onChange: (ids: string[]) => void;
}) {
    const label = (id: string) => names.find((n) => n.id === id)?.name || id;
    const move = (i: number, dir: -1 | 1) => {
        const next = [...ids];
        const j = i + dir;
        if (j < 0 || j >= next.length) return;
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
    };
    return (
        <div className="rk-adm-pick">
            {ids.length > 0 && (
                <div className="rk-adm-list">
                    {ids.map((id, i) => (
                        <article className="rk-adm-row" key={id}>
                            <div className="rk-adm-rowmain">
                                <b>{label(id)}</b>
                                <span>{i + 1}</span>
                            </div>
                            <div className="rk-adm-rowacts">
                                <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
                                    ↑
                                </button>
                                <button type="button" onClick={() => move(i, 1)} disabled={i === ids.length - 1}>
                                    ↓
                                </button>
                                <button type="button" className="rk-adm-danger" onClick={() => onChange(ids.filter((x) => x !== id))}>
                                    شيل
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            <div className="rk-adm-chips">
                {names
                    .filter((n) => !ids.includes(n.id))
                    .map((n) => (
                        <button key={n.id} type="button" onClick={() => onChange([...ids, n.id])}>
                            + {n.name}
                        </button>
                    ))}
            </div>
        </div>
    );
}

/* ---------- content: what the pages say and what shows in them ---------- */

function ContentTab({
    api,
    setNote,
    setErr,
}: {
    api: (path: string, init?: RequestInit) => Promise<Response>;
    setNote: (s: string | null) => void;
    setErr: (s: string | null) => void;
}) {
    const [content, setContent] = useState<Content>(DEFAULTS);
    const [sub, setSub] = useState<'hero' | 'layout' | 'home' | 'winter' | 'pay' | 'pages' | 'texts'>('hero');
    const [names, setNames] = useState<{ id: string; name: string }[]>([]);
    /* النص اللي ظاهر فعلاً في الهيرو دلوقتي — بنعرضه في الحقول بدل ما تكون فاضية */
    const [heroLive, setHeroLive] = useState({ kicker: '', title: '', sub: '', name: '' });
    const [busy, setBusy] = useState(false);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await api('/rest/v1/site_content?select=key,value');
                const rows = (await res.json()) as { key: string; value: unknown }[];
                const flat: Record<string, unknown> = {};
                rows.forEach((r) => {
                    flat[r.key] = r.value;
                });
                /* نفس الدمج اللي المتجر بيعمله: أي حقل جديد ناقص في الصف القديم
                   بياخد قيمته الافتراضية، فالصفحة ما تقعش على صف مكتوب قبل كده */
                setContent(mergeContent(flat));
                const p = await api('/rest/v1/products?select=id,name&order=sort.asc');
                setNames((await p.json()) as { id: string; name: string }[]);
                try {
                    const feat = await getFeatured(1);
                    const f = feat[0];
                    if (f) {
                        const cats = await getCategories();
                        const label = cats.find((c) => c.id === f.category)?.label || '';
                        setHeroLive({ kicker: label, title: f.name, sub: f.short, name: f.name });
                    }
                } catch {
                    /* لو المنتجات ما رجعتش، الحقول تفضل زي ما هي */
                }
            } catch (e) {
                setErr((e as Error).message);
            } finally {
                setLoaded(true);
            }
        })();
    }, [api, setErr]);

    const save = async (key: string, value: unknown) => {
        setBusy(true);
        setErr(null);
        setNote(null);
        const stamp = new Date().toISOString();
        try {
            /* الصف بيبقى موجود من أول مرة، فبنحدّثه. لو مش موجود بنضيفه.
               وبعدين بنقراه تاني — الرد 204 مش دليل إن حاجة اتكتبت. */
            const patch = await api(`/rest/v1/site_content?key=eq.${encodeURIComponent(key)}&select=key,value`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
                body: JSON.stringify({ value, updated_at: stamp }),
            });
            const patched = (await patch.json()) as { key: string; value: unknown }[];
            if (patched.length === 0) {
                await api('/rest/v1/site_content', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                    body: JSON.stringify({ key, value, updated_at: stamp }),
                });
            }
            const back = await api(`/rest/v1/site_content?select=key,value&key=eq.${encodeURIComponent(key)}`);
            const rows = (await back.json()) as { key: string; value: unknown }[];
            if (!rows.length || JSON.stringify(norm(rows[0].value)) !== JSON.stringify(norm(value))) {
                throw new Error('الطلب عدّى بس المحتوى ما اتغيّرش على السيرفر. حدّث الصفحة وجرّب تاني.');
            }
            clearContentCache();
            setNote('اتحفظ');
            window.setTimeout(() => setNote((n) => (n === 'اتحفظ' ? null : n)), 3200);
        } catch (e) {
            setErr((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const move = (key: string, dir: -1 | 1) => {
        const order = [...content.order];
        const i = order.indexOf(key);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        const next = { ...content, order };
        setContent(next);
        void save('order', order);
    };

    const toggleHidden = (key: string) => {
        const hidden = content.hidden.includes(key) ? content.hidden.filter((k) => k !== key) : [...content.hidden, key];
        setContent({ ...content, hidden });
        void save('hidden', hidden);
    };

    const togglePick = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

    if (!loaded) return <p className="rk-adm-empty">بتحمّل…</p>;

    const SUBS: { id: typeof sub; label: string }[] = [
        { id: 'hero', label: 'الهيرو' },
        { id: 'layout', label: 'الترتيب' },
        { id: 'home', label: 'الأقسام' },
        { id: 'winter', label: 'الشتاء' },
        { id: 'pay', label: 'الدفع' },
        { id: 'pages', label: 'الصفحات' },
        { id: 'texts', label: 'نصوص' },
    ];

    return (
        <section className="rk-adm-pane">
            <div className="rk-adm-subtabs" role="tablist" aria-label="أقسام المحتوى">
                {SUBS.map((s) => (
                    <button key={s.id} type="button" role="tab" aria-selected={sub === s.id} data-on={sub === s.id ? '1' : '0'} onClick={() => setSub(s.id)}>
                        {s.label}
                    </button>
                ))}
            </div>
            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'hero'}>
                <h2>الهيرو</h2>
                <p>
                    {heroLive.name
                        ? `الحقول مليانة بالنص اللي ظاهر على المتجر دلوقتي من «${heroLive.name}». لو غيّرت حقل، النص اللي تكتبه هو اللي يظهر.`
                        : 'النص اللي فوق أول صورة في الصفحة الرئيسية.'}
                </p>
                <div className="rk-adm-grid">
                    <label>
                        <span>السطر الصغير</span>
                        <input value={content.hero.kicker || heroLive.kicker} onChange={(e) => setContent({ ...content, hero: { ...content.hero, kicker: e.target.value } })} />
                    </label>
                    <label>
                        <span>العنوان</span>
                        <input value={content.hero.title || heroLive.title} onChange={(e) => setContent({ ...content, hero: { ...content.hero, title: e.target.value } })} />
                    </label>
                    <label className="rk-adm-wide">
                        <span>الوصف</span>
                        <input value={content.hero.sub || heroLive.sub} onChange={(e) => setContent({ ...content, hero: { ...content.hero, sub: e.target.value } })} />
                    </label>
                    <label>
                        <span>نص الزرار</span>
                        <input value={content.hero.cta} placeholder="اشتري" onChange={(e) => setContent({ ...content, hero: { ...content.hero, cta: e.target.value } })} />
                    </label>
                    <label>
                        <span>الزرار يفتح</span>
                        <input dir="ltr" value={content.hero.href} placeholder="/shop" onChange={(e) => setContent({ ...content, hero: { ...content.hero, href: e.target.value } })} />
                    </label>
                </div>
                <h2 style={{ marginTop: 6 }}>منتجات الهيرو</h2>
                <p>اللي تختاره يظهر في السلايدر بالترتيب ده. لو ما اخترتش حاجة، بيظهر المنتجات المميزة.</p>
                <Picker ids={content.hero.ids || []} names={names} onChange={(ids) => setContent({ ...content, hero: { ...content.hero, ids } })} />
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('hero', content.hero)} disabled={busy}>
                        حفظ الهيرو
                    </button>
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'layout'}>
                <h2>ترتيب أقسام الصفحة الرئيسية</h2>
                <p>اللي تشيله بيختفي من الصفحة، والترتيب من فوق لتحت.</p>
                <div className="rk-adm-list">
                    {content.order.map((k, i) => {
                        const hidden = content.hidden.includes(k);
                        return (
                            <article className="rk-adm-row" key={k} data-hidden={hidden ? '1' : '0'}>
                                <div className="rk-adm-rowmain">
                                    <b>{SECTION_LABEL[k] || k}</b>
                                    <span>{i + 1}</span>
                                </div>
                                <div className="rk-adm-rowacts">
                                    <button type="button" onClick={() => move(k, -1)} disabled={i === 0}>
                                        ↑
                                    </button>
                                    <button type="button" onClick={() => move(k, 1)} disabled={i === content.order.length - 1}>
                                        ↓
                                    </button>
                                    <button type="button" onClick={() => toggleHidden(k)}>
                                        {hidden ? 'إظهار' : 'إخفاء'}
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'home'}>
                <h2>من المتجر</h2>
                <p>اختار المنتجات اللي تظهر في الشبكة دي وبترتيب اختيارك.</p>
                <label>
                    <span>العنوان</span>
                    <input value={content.bestsellers.title} onChange={(e) => setContent({ ...content, bestsellers: { ...content.bestsellers, title: e.target.value } })} />
                </label>
                <Picker ids={content.bestsellers.ids || []} names={names} onChange={(ids) => setContent({ ...content, bestsellers: { ...content.bestsellers, ids } })} />
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('bestsellers', content.bestsellers)} disabled={busy}>
                        حفظ
                    </button>
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'home'}>
                <h2>العروض</h2>
                <label className="rk-adm-check">
                    <input type="checkbox" checked={content.offers.on} onChange={(e) => setContent({ ...content, offers: { ...content.offers, on: e.target.checked } })} />
                    <span>شريط العروض ظاهر في الصفحة</span>
                </label>
                <label>
                    <span>عنوان الشريط</span>
                    <input value={content.offers.title} onChange={(e) => setContent({ ...content, offers: { ...content.offers, title: e.target.value } })} />
                </label>
                <div className="rk-adm-chips">
                    {names
                        .filter((n) => !content.offers.items.some((i) => i.id === n.id))
                        .map((n) => (
                            <button
                                key={n.id}
                                type="button"
                                onClick={() => setContent({ ...content, offers: { ...content.offers, items: [...content.offers.items, { id: n.id, note: '' }] } })}
                            >
                                + {n.name}
                            </button>
                        ))}
                </div>
                {content.offers.items.map((it, idx) => (
                    <label key={it.id}>
                        <span>
                            {idx + 1}. {names.find((n) => n.id === it.id)?.name || it.id} — كلام العرض
                        </span>
                        <input
                            value={it.note}
                            placeholder="خصم ٢٠٪ لحد آخر الأسبوع"
                            onChange={(e) =>
                                setContent({
                                    ...content,
                                    offers: { ...content.offers, items: content.offers.items.map((x) => (x.id === it.id ? { ...x, note: e.target.value } : x)) },
                                })
                            }
                        />
                    </label>
                ))}
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('offers', content.offers)} disabled={busy}>
                        حفظ العروض
                    </button>
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'winter'}>
                <h2>قسم موسمي</h2>
                <label className="rk-adm-check">
                    <input type="checkbox" checked={content.seasonal.on} onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, on: e.target.checked } })} />
                    <span>القسم ظاهر في الصفحة</span>
                </label>
                {!content.seasonal.on && <p className="rk-adm-note">القسم مقفول دلوقتي، فمفيش نص منه ظاهر على المتجر. أول ما تشغّله، اللي تكتبه هنا هو اللي يظهر.</p>}
                <label>
                    <span>العنوان</span>
                    <input value={content.seasonal.title} placeholder="هدايا الشتاء" onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, title: e.target.value } })} />
                </label>
                <label>
                    <span>كلام القسم</span>
                    <textarea rows={2} value={content.seasonal.body} placeholder="مختارات الشتاء، متغلفة وجاهزة تتحط تحت الشجرة" onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, body: e.target.value } })} />
                </label>
                <Picker ids={content.seasonal.ids || []} names={names} onChange={(ids) => setContent({ ...content, seasonal: { ...content.seasonal, ids } })} />

                <h2 style={{ marginTop: 8 }}>ثيم الشتاء والكريسماس</h2>
                <label className="rk-adm-check">
                    <input
                        type="checkbox"
                        checked={content.seasonal.theme}
                        onChange={(e) =>
                            setContent({
                                ...content,
                                seasonal: { ...content.seasonal, theme: e.target.checked, snow: e.target.checked ? true : content.seasonal.snow },
                            })
                        }
                    />
                    <span>شغّل الثيم كله (تلج، شجرة، بابا نويل، هدايا، كرات)</span>
                </label>
                <p className="rk-adm-note">لما تقفله المتجر بيرجع زي ما هو بالظبط. اللمسات اللي تحت تقدر تشيلها واحدة واحدة.</p>
                <h2 style={{ marginTop: 8 }}>لمسة الشتاء</h2>
                <label className="rk-adm-check">
                    <input type="checkbox" checked={content.seasonal.snow} onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, snow: e.target.checked } })} />
                    <span>تلج خفيف في الهيرو</span>
                </label>
                <label>
                    <span>سطر الشتاء تحت زرار الهيرو</span>
                    <input
                        value={content.seasonal.heroLine}
                        placeholder="كل حاجة بتوصل مغلّفة، وفيه كارت صغير باسمك"
                        onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, heroLine: e.target.value } })}
                    />
                </label>
                <label className="rk-adm-check">
                    <input type="checkbox" checked={content.seasonal.ribbon} onChange={(e) => setContent({ ...content, seasonal: { ...content.seasonal, ribbon: e.target.checked } })} />
                    <span>فيونكة على العرض المميز</span>
                </label>
                <h2 style={{ marginTop: 8 }}>منتجات عليها تاج هدية</h2>
                <Picker ids={content.seasonal.giftIds || []} names={names} onChange={(giftIds) => setContent({ ...content, seasonal: { ...content.seasonal, giftIds } })} />
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('seasonal', content.seasonal)} disabled={busy}>
                        حفظ القسم
                    </button>
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'pay'}>
                <h2>طرق الدفع</h2>
                <p>اللي تقفله بيختفي من صفحة الدفع، والطريقة اللي من غير رقم مظبوط مش بتظهر للعميل أصلًا. مفيش بوابة دفع: التحويل يدوي، والأوردر بيتسجل «بانتظار تأكيد التحويل» لحد ما تأكده من تاب الأوردرات.</p>
                <label className="rk-adm-check">
                    <input type="checkbox" checked={content.pay.cod} onChange={(e) => setContent({ ...content, pay: { ...content.pay, cod: e.target.checked } })} />
                    <span>الدفع عند الاستلام</span>
                </label>

                <h2 style={{ marginTop: 8 }}>إنستا باي</h2>
                <label className="rk-adm-check">
                    <input
                        type="checkbox"
                        checked={content.pay.instapay.on}
                        onChange={(e) => setContent({ ...content, pay: { ...content.pay, instapay: { ...content.pay.instapay, on: e.target.checked } } })}
                    />
                    <span>التحويل على إنستا باي متاح</span>
                </label>
                <div className="rk-adm-grid">
                    <label>
                        <span>عنوان إنستا باي</span>
                        <input
                            dir="ltr"
                            value={content.pay.instapay.handle}
                            placeholder="name@instapay"
                            onChange={(e) => setContent({ ...content, pay: { ...content.pay, instapay: { ...content.pay.instapay, handle: e.target.value } } })}
                        />
                    </label>
                    <label>
                        <span>اسم صاحب الحساب (اختياري)</span>
                        <input
                            value={content.pay.instapay.holder}
                            placeholder="لو فاضي، السطر مش بيظهر للعميل"
                            onChange={(e) => setContent({ ...content, pay: { ...content.pay, instapay: { ...content.pay.instapay, holder: e.target.value } } })}
                        />
                    </label>
                    <label className="rk-adm-wide">
                        <span>لينك الدفع (اختياري)</span>
                        <input
                            dir="ltr"
                            value={content.pay.instapay.link}
                            placeholder="https://ipn.eg/..."
                            onChange={(e) => setContent({ ...content, pay: { ...content.pay, instapay: { ...content.pay.instapay, link: e.target.value } } })}
                        />
                    </label>
                </div>
                {content.pay.instapay.on && content.pay.instapay.handle.trim().length < 4 && <p className="rk-adm-note">مفيش عنوان مكتوب، فاختيار إنستا باي مش هيظهر للعميل.</p>}

                <h2 style={{ marginTop: 8 }}>محفظة إلكترونية</h2>
                <label className="rk-adm-check">
                    <input
                        type="checkbox"
                        checked={content.pay.wallet.on}
                        onChange={(e) => setContent({ ...content, pay: { ...content.pay, wallet: { ...content.pay.wallet, on: e.target.checked } } })}
                    />
                    <span>التحويل على المحفظة متاح</span>
                </label>
                <div className="rk-adm-grid">
                    <label>
                        <span>رقم المحفظة</span>
                        <input
                            dir="ltr"
                            inputMode="tel"
                            value={content.pay.wallet.number}
                            placeholder="01xxxxxxxxx"
                            onChange={(e) => setContent({ ...content, pay: { ...content.pay, wallet: { ...content.pay.wallet, number: e.target.value } } })}
                        />
                    </label>
                    <label>
                        <span>اسم صاحب المحفظة</span>
                        <input
                            value={content.pay.wallet.holder}
                            onChange={(e) => setContent({ ...content, pay: { ...content.pay, wallet: { ...content.pay.wallet, holder: e.target.value } } })}
                        />
                    </label>
                </div>
                {content.pay.wallet.on && content.pay.wallet.number.replace(/\D/g, '').length < 10 && <p className="rk-adm-note">رقم المحفظة ناقص، فاختيار المحفظة مش هيظهر للعميل.</p>}

                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('pay', content.pay)} disabled={busy}>
                        حفظ الدفع
                    </button>
                </div>
                <p className="rk-adm-note">سطور «شريط الطمأنينة» اللي تحت المنتجات بتتعدّل من تاب «نصوص».</p>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'pages'}>
                <h2>صفحات المتجر</h2>
                <p>عنوان كل صفحة ونصها. كل سطر في الفقرة بيطلع فقرة لوحده، وأي سطر يبدأ بـ «- » بيطلع نقطة في قايمة.</p>
                {DOC_SLUGS.map((slug) => {
                    const doc: Doc = content.docs[slug] || DEFAULTS.docs[slug];
                    const setDoc = (next: Doc) => setContent({ ...content, docs: { ...content.docs, [slug]: next } });
                    return (
                        <div key={slug} className="rk-adm-doc">
                            <h3 dir="ltr">{slug}</h3>
                            <div className="rk-adm-grid">
                                <label>
                                    <span>العنوان</span>
                                    <input value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
                                </label>
                                <label className="rk-adm-wide">
                                    <span>السطر التحتاني</span>
                                    <input value={doc.lede} onChange={(e) => setDoc({ ...doc, lede: e.target.value })} />
                                </label>
                            </div>
                            {doc.sections.map((s, i) => {
                                const body = [...(s.p || []), ...(s.list || []).map((x) => '- ' + x)].join('\n');
                                return (
                                    <div key={i} className="rk-adm-sec">
                                        <label>
                                            <span>عنوان فرعي {i + 1}</span>
                                            <input
                                                value={s.h || ''}
                                                onChange={(e) => {
                                                    const sections = doc.sections.map((x, j) => (j === i ? { ...x, h: e.target.value } : x));
                                                    setDoc({ ...doc, sections });
                                                }}
                                            />
                                        </label>
                                        <label className="rk-adm-wide">
                                            <span>النص</span>
                                            <textarea
                                                rows={4}
                                                value={body}
                                                onChange={(e) => {
                                                    const lines = e.target.value.split('\n');
                                                    const p = lines.filter((l) => l.trim() !== '' && !l.startsWith('- '));
                                                    const list = lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
                                                    const sections = doc.sections.map((x, j) => (j === i ? { ...x, p, list: list.length ? list : undefined } : x));
                                                    setDoc({ ...doc, sections });
                                                }}
                                            />
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('docs', content.docs)} disabled={busy}>
                        حفظ الصفحات
                    </button>
                </div>
            </div>

            <div className="rk-adm-card rk-adm-form" hidden={sub !== 'texts'}>
                <h2>نصوص ثابتة</h2>
                <p>سطور الشريط اللي تحت المنتجات، وكروت آخر الصفحة، وسطر الفوتر.</p>
                <h3>شريط الطمأنينة</h3>
                {content.texts.trust.map(([t, n], i) => (
                    <div key={i} className="rk-adm-grid">
                        <label>
                            <span>السطر {i + 1}</span>
                            <input
                                value={t}
                                onChange={(e) => {
                                    const trust = content.texts.trust.map((x, j) => (j === i ? ([e.target.value, x[1]] as [string, string]) : x));
                                    setContent({ ...content, texts: { ...content.texts, trust } });
                                }}
                            />
                        </label>
                        <label>
                            <span>الوصف</span>
                            <input
                                value={n}
                                onChange={(e) => {
                                    const trust = content.texts.trust.map((x, j) => (j === i ? ([x[0], e.target.value] as [string, string]) : x));
                                    setContent({ ...content, texts: { ...content.texts, trust } });
                                }}
                            />
                        </label>
                    </div>
                ))}
                <h3>كروت قبل الشراء</h3>
                {content.texts.cards.map((c, i) => (
                    <div key={i} className="rk-adm-grid">
                        <label>
                            <span>العنوان</span>
                            <input
                                value={c.t}
                                onChange={(e) => {
                                    const cards = content.texts.cards.map((x, j) => (j === i ? { ...x, t: e.target.value } : x));
                                    setContent({ ...content, texts: { ...content.texts, cards } });
                                }}
                            />
                        </label>
                        <label>
                            <span>السطر</span>
                            <input
                                value={c.s}
                                onChange={(e) => {
                                    const cards = content.texts.cards.map((x, j) => (j === i ? { ...x, s: e.target.value } : x));
                                    setContent({ ...content, texts: { ...content.texts, cards } });
                                }}
                            />
                        </label>
                    </div>
                ))}
                <label className="rk-adm-wide">
                    <span>روابط السوشيال — سطر لكل واحد بالشكل: الاسم | الرابط</span>
                    <textarea
                        rows={3}
                        dir="ltr"
                        placeholder="Instagram | https://instagram.com/..."
                        value={(content.texts.social || []).map((s) => `${s.t} | ${s.u}`).join('\n')}
                        onChange={(e) =>
                            setContent({
                                ...content,
                                texts: {
                                    ...content.texts,
                                    social: e.target.value
                                        .split('\n')
                                        .map((line) => {
                                            const [t, u] = line.split('|');
                                            return { t: (t || '').trim(), u: (u || '').trim() };
                                        })
                                        .filter((x) => x.t && x.u),
                                },
                            })
                        }
                    />
                </label>
                <label className="rk-adm-wide">
                    <span>سطر الفوتر</span>
                    <input value={content.texts.footline} onChange={(e) => setContent({ ...content, texts: { ...content.texts, footline: e.target.value } })} />
                </label>
                <div className="rk-adm-actions">
                    <button type="button" className="rk-adm-primary" onClick={() => save('texts', content.texts)} disabled={busy}>
                        حفظ النصوص
                    </button>
                </div>
            </div>
        </section>
    );
}
