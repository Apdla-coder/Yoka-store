import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Closing, Link, go, usePath } from './kit';
import { BrandSeal } from './Brand';
import { Hero, type HeroSlide } from './Hero';
import { useReveal } from './useReveal';
import { useCart } from './cart';
import { CheckoutPage } from './checkout';
import { StorePage, DOC_SLUGS } from './pages';
import { Footer } from './footer';
import { useWishlist, HeartIcon } from './wishlist';
import { useMeta } from './meta';
import { SHIPPING, money, toView, type ProductView } from './data';
import { pdpRenders } from './data/products';
import { loadReviews, scores, forProduct, type Review, type Score } from './data/reviews';
import { useCatalogue, useProduct } from './data/useCatalogue';
import { BUDGETS, GOALS, SKINS, consult, detect, replyTo, type Budget, type Concern, type Goal, type Skin } from './consult';
import { askModel, compose, modelReady, read, type Turn } from './advisor';
import { AdminPage } from './admin';
import { useContent } from './data/content';
import { StarIcon, useXmas } from './xmas';
import bandPhoto from './photos/xmas-band.webp';
import treePhoto from './photos/mascot-tree.webp';

import mascot from './photos/mascot.jpg';
import flatlay from './photos/flatlay.jpg';

/* ---------- small drawn chrome ---------- */

function Ico({ name }: { name: 'bag' | 'close' | 'plus' | 'minus' | 'search' }) {
    const d: Record<string, React.ReactNode> = {
        bag: (
            <>
                <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </>
        ),
        close: (
            <>
                <path d="M6 6l12 12M18 6L6 18" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        minus: <path d="M5 12h14" />,
        search: (
            <>
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
            </>
        ),
    };
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {d[name]}
        </svg>
    );
}

const CHROME = ['مكياج', 'سكين كير', 'عطور', 'العروض'];

/* a tile never shows as an empty box: the field is painted by the card,
   the render fades in only once it has decoded */
function Tile({ src, alt, className }: { src: string; alt: string; className?: string }) {
    const [on, setOn] = useState(false);
    const ref = useRef<HTMLImageElement | null>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (el.complete && el.naturalWidth > 0) setOn(true);
        let alive = true;
        if (el.decode) el.decode().then(() => alive && setOn(true)).catch(() => alive && setOn(true));
        return () => {
            alive = false;
        };
    }, [src]);
    return (
        <img
            ref={ref}
            src={src}
            alt={alt}
            loading="eager"
            decoding="async"
            className={(className || '') + (on ? ' is-on' : '')}
            onLoad={() => setOn(true)}
            onError={() => setOn(true)}
        />
    );
}

/* ---------- التقييمات وحالة المخزون ---------- */

function useReviews(): Review[] {
    const [rows, setRows] = useState<Review[]>([]);
    useEffect(() => {
        let live = true;
        loadReviews().then((r) => {
            if (live) setRows(r);
        });
        return () => {
            live = false;
        };
    }, []);
    return rows;
}

function Stars({ value, size = 13 }: { value: number; size?: number }) {
    const pct = Math.max(0, Math.min(100, (value / 5) * 100));
    return (
        <span className="rk-stars" style={{ ['--s' as string]: size + 'px' }} aria-hidden="true">
            <span className="rk-stars-bg">★★★★★</span>
            <span className="rk-stars-on" style={{ width: pct.toFixed(1) + '%' }}>
                ★★★★★
            </span>
        </span>
    );
}

/* حالة المخزون من الرقم نفسه: صفر = خلص، واحد لثلاثة = آخر قطعة */
function stockOf(stock: number | null | undefined) {
    const n = typeof stock === 'number' ? stock : null;
    if (n === null) return { label: '', tone: 'none' as const, out: false };
    if (n <= 0) return { label: 'خلص', tone: 'out' as const, out: true };
    if (n <= 3) return { label: 'آخر قطعة', tone: 'low' as const, out: false };
    return { label: 'متوفر', tone: 'in' as const, out: false };
}

/* كارت المنتج: لو المنتج ليه فيديو، بيتشغّل مكتوم ولف لما الكارت يبان في
   الشاشة (موبايل) أو يتعمله هوفر (ديسكتوب). مش بيتحمّل قبل كده خالص،
   وأقصى فيديوهين شغالين في نفس الوقت. لو الفيديو ما اشتغلش، الصورة هي اللي
   ظاهرة زي العادي. */
const MAX_CARD_VIDEOS = 2;
const liveVideos = new Set<HTMLVideoElement>();

/* سعر السطر: سعر المقاس لو اتحفظ مع السطر، وإلا سعر المنتج */
function lineUnit(line: { price?: number | null }, price: number) {
    return typeof line.price === 'number' && line.price > 0 ? line.price : price;
}

/* أقل سعر في المنتج لو المقاسات بسعر مختلف، عشان الكارت ما يكتبش سعر مش موجود */
function priceFrom(p: ProductView) {
    const prices = p.variantRows.map((v) => v.price).filter((n): n is number => typeof n === 'number' && n > 0);
    if (prices.length === 0) return null;
    const min = Math.min(...prices);
    return min < p.price ? min : null;
}

/* زرار الشراء المباشر على كارت المنتج */
function BuyNow({ p }: { p: ProductView }) {
    const cart = useCart();
    const v = p.variantRows[0];
    const out = stockOf(v && typeof v.stock === 'number' ? v.stock : p.stock).out;
    if (out) return null;
    const buy = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.preventDefault();
        e.stopPropagation();
        cart.add(p.id, (v && v.label) || p.size || 'قطعة واحدة', 1, v && v.price ? v.price : null);
        go('/checkout');
    };
    return (
        <span
            className="rk-gcard-buy"
            role="button"
            tabIndex={0}
            onClick={buy}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') buy(e);
            }}
        >
            اشتري الآن
        </span>
    );
}

function CardMedia({ p }: { p: ProductView }) {
    const clip = (p.media || []).find((m) => m.t === 'video');
    const host = useRef<HTMLSpanElement | null>(null);
    const vid = useRef<HTMLVideoElement | null>(null);
    const hover = useRef(false);
    const sync = useRef<() => void>(() => {});
    const [on, setOn] = useState(false);

    useEffect(() => {
        const el = vid.current;
        if (!clip || !el || !host.current) return;
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        let visible = false;

        const stop = () => {
            el.pause();
            liveVideos.delete(el);
            setOn(false);
        };
        const start = () => {
            if (!el.getAttribute('src')) el.setAttribute('src', clip.url);
            if (!liveVideos.has(el) && liveVideos.size >= MAX_CARD_VIDEOS) {
                const first = liveVideos.values().next().value as HTMLVideoElement | undefined;
                if (first) {
                    first.pause();
                    liveVideos.delete(first);
                }
            }
            liveVideos.add(el);
            const run = el.play();
            if (run && run.catch) run.catch(() => setOn(false));
            setOn(true);
        };
        const tick = () => {
            const want = visible && (canHover ? hover.current : true);
            if (want) start();
            else stop();
        };
        sync.current = tick;

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    visible = e.isIntersecting && e.intersectionRatio >= 0.55;
                });
                tick();
            },
            { threshold: [0, 0.55, 1] },
        );
        io.observe(host.current);
        return () => {
            io.disconnect();
            stop();
        };
    }, [clip]);

    return (
        <span
            className="rk-gcard-img"
            ref={host}
            onMouseEnter={() => {
                hover.current = true;
                sync.current();
            }}
            onMouseLeave={() => {
                hover.current = false;
                sync.current();
            }}
        >
            <Tile src={p.render || p.photo} alt={p.alt} />
            {clip ? (
                <video
                    ref={vid}
                    className={'rk-gcard-vid' + (on ? ' is-on' : '')}
                    poster={clip.poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                    disablePictureInPicture
                    aria-hidden="true"
                    tabIndex={-1}
                />
            ) : null}
        </span>
    );
}

/* منيو التوجل: بيتفتح من الشمال، فيه المتجر والفئات والصفحات */
function Head() {
    const { count } = useCart();
    const { cats } = useContent();
    const path = usePath();
    const [open, setOpen] = useState(false);
    const [hide, setHide] = useState(false);
    const [over, setOver] = useState(true);

    /* الشريط بينزل مع السكرول لتحت ويرجع لما تطلع لفوق */
    useEffect(() => {
        let last = window.scrollY;
        let raf = 0;
        const upd = () => {
            raf = 0;
            const y = window.scrollY;
            const d = y - last;
            /* شفاف وهو فوق الهيرو، وبقى أبيض بعد ما تعدّيه */
            const hero = document.querySelector('.rk-h2');
            setOver(hero ? y < hero.getBoundingClientRect().height * 0.55 : false);
            if (Math.abs(d) > 6) {
                setHide(y > 140 && d > 0);
                last = y;
            }
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(upd);
        };
        upd();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (raf) cancelAnimationFrame(raf);
        };
    }, []);

    useEffect(() => {
        setOpen(false);
    }, [path]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <header className={'rk-head' + (over ? ' is-over' : '') + (hide && !open ? ' is-hide' : '')}>
            <Link to="/" className="rk-mark">
                <BrandSeal size={22} />
                <span>
                    YOKA<i>STORE</i>
                </span>
            </Link>
            <nav className="rk-chrome" aria-label="الأقسام">
                {CHROME.map((c) => (
                    <Link key={c} to="/" className="rk-chrome-item">
                        {c}
                    </Link>
                ))}
            </nav>
            <button
                type="button"
                className="rk-burger"
                aria-label={open ? 'اقفل المنيو' : 'افتح المنيو'}
                aria-expanded={open}
                aria-controls="rk-menu"
                data-on={open ? '1' : '0'}
                onClick={() => setOpen((v) => !v)}
            >
                <i />
                <i />
                <i />
            </button>
            <Link to="/cart" className="rk-bag" aria-label={count > 0 ? 'السلة، فيها ' + count + ' قطعة' : 'السلة'}>
                <Ico name="bag" />
                {count > 0 && <b>{count}</b>}
            </Link>
            {open && (
                <div className="rk-menu-wrap">
                    <button type="button" className="rk-menu-veil" aria-label="اقفل المنيو" onClick={() => setOpen(false)} />
                    <div className="rk-menu" id="rk-menu" role="dialog" aria-modal="true" aria-label="منيو المتجر">
                        <div className="rk-menu-head">
                            <span>YOKA STORE</span>
                            <button type="button" className="rk-menu-x" onClick={() => setOpen(false)} aria-label="اقفل المنيو">
                                ✕
                            </button>
                        </div>

                        <p className="rk-menu-k">المتجر</p>
                        <div className="rk-menu-links">
                            <Link to="/shop">كل المنتجات</Link>
                            <Link to="/wishlist">المفضلة</Link>
                            <Link to="/cart">السلة{count > 0 ? ' · ' + count : ''}</Link>
                        </div>

                        <p className="rk-menu-k">الفئات</p>
                        <div className="rk-menu-links">
                            {cats.map((c) => (
                                <Link key={c.id} to={'/shop?cat=' + c.id}>
                                    {c.label}
                                </Link>
                            ))}
                        </div>

                        <p className="rk-menu-k">الصفحات</p>
                        <div className="rk-menu-links">
                            <Link to="/about">من نحن؟</Link>
                            <Link to="/shipping">الشحن والتوصيل</Link>
                            <Link to="/returns">الاسترجاع</Link>
                            <Link to="/faq">أسئلة شائعة</Link>
                            <Link to="/contact">كلمنا</Link>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

/* ---------- home ---------- */

const FALLBACK_FIELD = '#8C2A4A';
const FALLBACK_INK = '#E3B9CC';

/* the hero slides are built from the catalogue, never typed here */
function slidesFrom(featured: ReturnType<typeof useCatalogue>['featured']): HeroSlide[] {
    return featured.slice(0, 5).map((p) => ({
        id: p.id,
        word: p.colorway.word,
        kicker: p.catLabel,
        title: [p.name, p.tagline] as [string, string],
        sub: p.short,
        price: p.price,
        name: p.name,
        render: p.render,
        alt: p.alt,
        field: p.colorway.field,
        fieldDeep: p.colorway.fieldDeep,
        ink: p.colorway.ink,
        glow: p.colorway.glow,
        wv: 27,
    }));
}



function Essentials({ slides }: { slides: HeroSlide[] }) {
    return (
        <section className="rk-ess">
            <div className="rk-ess-head" data-reveal="up">
                <h2 className="rk-ess-h">خمسة أساسيات. روتينك.</h2>
                <span className="rk-ess-note">اسحب</span>
            </div>
            <div className="rk-ess-row">
                {slides.map((sl) => (
                    <Link
                        key={sl.id}
                        to={'/product/' + sl.id}
                        className="rk-ess-card"
                        style={{ background: sl.field }}
                        data-reveal="up"
                    >
                        <span className="rk-ess-img">
                            <Tile src={sl.render} alt={sl.alt} />
                        </span>
                        <span className="rk-ess-foot">
                            <span className="rk-ess-name">{sl.name}</span>
                            <span className="rk-ess-price">{money(sl.price)} ج.م</span>
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function Editorial() {
    return (
        <section className="rk-edit">
            <div className="rk-edit-photo" data-reveal="up">
                <img src={flatlay} alt="منتجات يوكا على قماش كريمي" loading="lazy" decoding="async" />
            </div>
            <div className="rk-edit-copy" data-reveal="up">
                <span className="rk-edit-kick">يوكا ستور</span>
                <h2 className="rk-edit-h">
                    عناية نباتية
                    <br />
                    للوش والجسم
                </h2>
                <p className="rk-edit-p">
                    مكوّنات نباتية بنختارها واحدة واحدة، وتركيبات بسيطة بتعمل اللي مكتوب عليها بالظبط.
                </p>
                <Link to="/" className="rk-edit-link">
                    اتفرج على كل حاجة
                </Link>
            </div>
        </section>
    );
}


/* ---------- the shop, its own page ---------- */

export function Shop() {
    const { products, cats } = useCatalogue();
    const reviewRows = useReviews();
    const scoreMap = useMemo(() => scores(reviewRows), [reviewRows]);
    const xmas = useXmas();
    const [cat, setCat] = useState<string>(() => {
        const m = /[?&]cat=([^&]+)/.exec(typeof window === 'undefined' ? '' : window.location.search);
        return m ? decodeURIComponent(m[1]) : 'all';
    });
    const [q, setQ] = useState('');
    const [sort, setSort] = useState<'featured' | 'asc' | 'desc'>('featured');
    const rows = useMemo(() => {
        const needle = q.trim().toLowerCase();
        const found = products.filter((p) => {
            if (cat !== 'all' && p.cat !== cat) return false;
            if (!needle) return true;
            return (p.name + ' ' + p.catLabel + ' ' + (p.blurb || '')).toLowerCase().includes(needle);
        });
        if (sort === 'asc') return [...found].sort((a, b) => a.price - b.price);
        if (sort === 'desc') return [...found].sort((a, b) => b.price - a.price);
        return found;
    }, [products, cat, q, sort]);

    return (
        <>
            <Head />

            <section className="rk-shop">
                <header className="rk-shop-head">
                    <h1 className="rk-shop-h">المتجر</h1>
                    <span className="rk-caps" aria-live="polite">
                        {rows.length} {rows.length === 1 ? 'منتج' : 'منتجات'}
                    </span>
                </header>

                <div className="rk-shopsearch">
                    <label className="rk-searchfield">
                        <Ico name="search" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="دوّر على منتج…"
                            aria-label="ابحث في المتجر"
                        />
                        {q !== '' && (
                            <button type="button" className="rk-searchclear" onClick={() => setQ('')} aria-label="امسح البحث">
                                <Ico name="close" />
                            </button>
                        )}
                    </label>
                    <label className="rk-sortfield">
                        <select value={sort} onChange={(e) => setSort(e.target.value as 'featured' | 'asc' | 'desc')} aria-label="ترتيب النتائج">
                            <option value="featured">الافتراضي</option>
                            <option value="asc">الأقل سعرًا</option>
                            <option value="desc">الأعلى سعرًا</option>
                        </select>
                    </label>
                </div>

                <div className="rk-filters" role="group" aria-label="فلترة المنتجات">
                    <button type="button" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
                        كل حاجة
                    </button>
                    {cats.map((c) => (
                        <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                            {c.label}
                        </button>
                    ))}
                </div>

                {rows.length === 0 && (
                    <div className="rk-shopempty">
                        <p className="rk-pemptytitle">مفيش نتيجة للبحث ده</p>
                        <p className="rk-plede">جرّب كلمة تانية، أو شيل الفلتر وشوف كل المنتجات.</p>
                        <button
                            type="button"
                            className="rk-pill rk-pill-dark"
                            onClick={() => {
                                setQ('');
                                setCat('all');
                                setSort('featured');
                            }}
                        >
                            شوف كل المنتجات
                        </button>
                    </div>
                )}

                <div className="rk-cloudgrid rk-shopgrid">
                    {rows.map((p, i) => (
                        <Link
                            key={p.id}
                            to={'/product/' + p.slug}
                            className="rk-gcard"
                            style={
                                {
                                    background: p.colorway.field,
                                    '--field': p.colorway.field,
                                    '--ink': p.colorway.ink,
                                    '--glow': p.colorway.glow,
                                    '--d': i * 45 + 'ms',
                                } as React.CSSProperties
                            }
                        >
                            <span className="rk-gcard-media">
                                <CardMedia p={p} />
                                {p.badge ? (
                                    <span className="rk-gcard-badge" data-hot={/الأكثر|best/i.test(p.badge) ? '1' : undefined}>
                                        {p.badge}
                                    </span>
                                ) : null}
                                {stockOf(p.stock).label && stockOf(p.stock).tone !== 'in' ? (
                                    <span className="rk-gcard-stock" data-t={stockOf(p.stock).tone}>
                                        {stockOf(p.stock).label}
                                    </span>
                                ) : null}
                            </span>
                            <span className="rk-gcard-foot">
                                <span className="rk-gcard-name">{p.name}</span>
                                {scoreMap.get(p.id) ? (
                                    <span className="rk-gcard-rate">
                                        <Stars value={scoreMap.get(p.id)!.avg} size={11} />
                                        <i>{scoreMap.get(p.id)!.count}</i>
                                    </span>
                                ) : (
                                    <span className="rk-gcard-rate is-blank" aria-hidden="true" />
                                )}
                                <span className="rk-gcard-price">
                                    {priceFrom(p) !== null ? 'من ' : ''}
                                    {money(priceFrom(p) ?? p.price)} <i>ج.م</i>
                                </span>
                                <BuyNow p={p} />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="rk-sealband">
                <div className="rk-sealrow">
                    <BrandSeal size={52} />
                    <div className="rk-sealtxt">
                        <p className="rk-sealline">منتجات مختارة، أسعار مكتوبة، وشحن واضح من أول صفحة.</p>
                        <span className="rk-sealword" aria-hidden="true">
                            YOKA STORE
                        </span>
                    </div>
                </div>
            </section>

            <HCards />

        </>
    );
}

export function Home() {
    const { products, featured } = useCatalogue();
    const reviewRows = useReviews();
    const scoreMap = useMemo(() => scores(reviewRows), [reviewRows]);
    const content = useContent();
    const slides = useMemo(() => {
        const all = slidesFrom(featured);
        const chosen = content.hero.ids.map((id) => all.find((s2) => s2.id === id)).filter(Boolean) as typeof all;
        return chosen.length > 0 ? chosen : all;
    }, [featured, content.hero.ids]);
    const picks = useMemo(() => {
        const chosen = content.bestsellers.ids
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is (typeof products)[number] => Boolean(p));
        return (chosen.length > 0 ? chosen : products.slice(0, 4)).slice(0, 8);
    }, [content.bestsellers.ids, products]);

    const goAll = () => {
        const el = document.getElementById('rk-all');
        if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    const gifts = new Set(content.seasonal.on ? content.seasonal.giftIds : []);
    const card = (p: (typeof products)[number], i: number) => (
        <Link
            key={p.id}
            to={'/product/' + p.slug}
            className="rk-gcard"
            style={
                {
                    background: p.colorway.field,
                    '--field': p.colorway.field,
                    '--ink': p.colorway.ink,
                    '--glow': p.colorway.glow,
                    '--d': i * 45 + 'ms',
                } as React.CSSProperties
            }
        >
            <span className="rk-gcard-media">
                <CardMedia p={p} />
                {p.badge ? (
                    <span className="rk-gcard-badge" data-hot={/الأكثر|best/i.test(p.badge) ? '1' : undefined}>
                        {p.badge}
                    </span>
                ) : null}
                {stockOf(p.stock).label && stockOf(p.stock).tone !== 'in' ? (
                    <span className="rk-gcard-stock" data-t={stockOf(p.stock).tone}>
                        {stockOf(p.stock).label}
                    </span>
                ) : null}
            </span>
            <span className="rk-gcard-foot">
                <span className="rk-gcard-name">{p.name}</span>
                {scoreMap.get(p.id) ? (
                    <span className="rk-gcard-rate">
                        <Stars value={scoreMap.get(p.id)!.avg} size={11} />
                        <i>{scoreMap.get(p.id)!.count}</i>
                    </span>
                ) : (
                    <span className="rk-gcard-rate is-blank" aria-hidden="true" />
                )}
                <span className="rk-gcard-price">
                    {priceFrom(p) !== null ? 'من ' : ''}
                    {money(priceFrom(p) ?? p.price)} <i>ج.م</i>
                </span>
                <BuyNow p={p} />
            </span>
            {gifts.has(p.id) ? (
                <span className="rk-gift-tag">
                    <StarIcon s={10} fill="#6e2438" />
                    هدية
                </span>
            ) : null}
        </Link>
    );

    const blocks: Record<string, React.ReactNode> = {
        cats: <CatStrip />,
        hero: slides.length ? (
            <Hero
                slides={slides}
                copy={{
                    ...content.hero,
                    snow: content.seasonal.on && content.seasonal.snow,
                    theme: content.seasonal.theme,
                    line: content.seasonal.on ? content.seasonal.heroLine : '',
                }}
            />
        ) : (
            <section className="rk-h2 rk-h2-skel" aria-hidden="true" />
        ),
        consult: (
            <section className="rk-ask" aria-label="مستشار YOKA">
                <Link to="/consult" className="rk-askcard">
                    <span className="rk-asktxt">
                        <b>مش عارفة تختاري؟</b>
                        <span>اسألي مستشار YOKA وهو يرشحلك من اللي عندنا.</span>
                    </span>
                    <span className="rk-askgo" aria-hidden="true">
                        →
                    </span>
                </Link>
            </section>
        ),
        essentials: <Essentials slides={slides} />,
        editorial: <Editorial />,
        bestsellers: (
            <section className="rk-cloud" id="rk-all">
                <div className="rk-cloudhead">
                    <h2 className="rk-h3">{content.bestsellers.title || 'من المتجر'}</h2>
                    <Link to="/shop" className="rk-caps rk-seeall">
                        كل المنتجات ({products.length})
                    </Link>
                </div>
                <div className="rk-cloudgrid rk-cloudgrid-home">{picks.map(card)}</div>
            </section>
        ),
        offers:
            content.offers.on && content.offers.items.length > 0 ? (
                <Offers
                    title={content.offers.title}
                    items={content.offers.items}
                    products={products}
                    ribbon={content.seasonal.on && content.seasonal.ribbon}
                />
            ) : null,
        seasonal:
            content.seasonal.on && content.seasonal.ids.length > 0 ? (
                <Winter
                    title={content.seasonal.title}
                    body={content.seasonal.body}
                    items={content.seasonal.ids.map((id) => ({ id, note: '' }))}
                    products={products}
                    gifts={gifts}
                    theme={content.seasonal.theme}
                />
            ) : null,
        sealband: (
            <section className="rk-sealband">
                <div className="rk-sealrow">
                    <BrandSeal size={52} />
                    <div className="rk-sealtxt">
                        <p className="rk-sealline">منتجات مختارة، أسعار مكتوبة، وشحن واضح من أول صفحة.</p>
                        <span className="rk-sealword" aria-hidden="true">
                            YOKA STORE
                        </span>
                    </div>
                </div>
            </section>
        ),
        trust: (
            <TrustRow />
        ),
        cards: (
            <HCards />
        ),
    };

    const trust = content.texts.trust;
    const cards = content.texts.cards;
    const visible = content.order.filter((k) => !content.hidden.includes(k));

    return (
        <div className="rk-home">
            <Head />
            {visible.map((k) => (
                <React.Fragment key={k}>{blocks[k] ?? null}</React.Fragment>
            ))}
        </div>
    );
}



/* ---------- الفئات: أول خمسة ثابتين فوق، والباقي بعدهم ---------- */
const ESSENTIAL_CATS = 5;

function CatStrip() {
    const { products, cats } = useCatalogue();
    if (cats.length === 0) return null;
    const top = cats.slice(0, ESSENTIAL_CATS);
    const rest = cats.slice(ESSENTIAL_CATS);
    const count = (id: string) => products.filter((p) => p.cat === id).length;
    const card = (c: { id: string; label: string }) => {
        const cover = products.find((p) => p.cat === c.id);
        const n = count(c.id);
        return (
            <Link key={c.id} to={'/shop?cat=' + c.id} className="rk-catcard">
                <span className="rk-catpic">
                    {cover ? <Tile src={cover.render || cover.photo} alt="" /> : <span className="rk-catdot" aria-hidden="true" />}
                </span>
                <span className="rk-catname">{c.label}</span>
                <span className="rk-catcount">{n === 1 ? 'منتج واحد' : n + ' منتجات'}</span>
            </Link>
        );
    };
    return (
        <section className="rk-cats" aria-label="فئات المتجر">
            <div className="rk-cats-head">
                <span className="rk-cats-kick">اتفرجي على</span>
                <Link to="/shop" className="rk-cats-all">
                    كل المنتجات
                </Link>
            </div>
            <div className="rk-cats-top">{top.map(card)}</div>
            {rest.length > 0 ? (
                <>
                    <span className="rk-cats-more">وكمان</span>
                    <div className="rk-cats-row">{rest.map(card)}</div>
                </>
            ) : null}
        </section>
    );
}

/* ---------- أجواء الشتاء: قسم دافي بلونه الخاص ---------- */
function Winter({
    title,
    body,
    items,
    products,
    gifts,
    theme,
}: {
    title: string;
    body: string;
    items: { id: string; note: string }[];
    products: { id: string; slug: string; name: string; price: number; render?: string; photo?: string; alt: string }[];
    gifts: Set<string>;
    theme?: boolean;
}) {
    const rows = items
        .map((it) => ({ it, p: products.find((x) => x.id === it.id) }))
        .filter((r): r is { it: { id: string; note: string }; p: NonNullable<(typeof products)[number]> } => Boolean(r.p));
    if (rows.length === 0) return null;
    return (
        <section
            className={'rk-win' + (theme ? ' is-xmas' : '')}
            aria-label={title || 'أجواء الشتاء'}
            style={theme ? ({ ['--xmas-band' as string]: `url(${bandPhoto})` } as React.CSSProperties) : undefined}
        >
            <div className="rk-win-head">
                <div className="rk-win-copy">
                    <span className="rk-win-kick">أجواء الشتاء</span>
                    <h2 className="rk-win-title">
                        {title || 'هدايا الشتا'}
                    </h2>
                    {body ? <p className="rk-win-body">{body}</p> : null}
                </div>
                {theme ? (
                    <div className="rk-win-art rk-win-art-photo">
                        <img src={treePhoto} alt="" draggable={false} decoding="async" />
                    </div>
                ) : null}
            </div>
            <div className="rk-win-row">
                {rows.map(({ it, p }, i) => (
                    <Link key={it.id + i} to={'/product/' + p.slug} className="rk-win-card">
                        <span className="rk-win-pic">
                            <Tile src={p.render || p.photo} alt={p.alt} />
                        </span>
                        <span className="rk-win-body2">
                            <b>{p.name}</b>
                            <span className="rk-win-price">{money(p.price)} ج.م</span>
                            {it.note ? <span className="rk-win-note">{it.note}</span> : null}
                        </span>
                        {gifts.has(p.id) ? (
                            <span className="rk-win-tag">
                                <StarIcon s={10} fill="#6e2438" />
                                هدية
                            </span>
                        ) : null}
                    </Link>
                ))}
            </div>
        </section>
    );
}

/* ---------- العروض: لحظة خاصة في الصفحة، مش شبكة منتجات تانية ---------- */
function Offers({
    title,
    items,
    products,
    ribbon,
}: {
    title: string;
    items: { id: string; note: string }[];
    ribbon?: boolean;
    products: { id: string; slug: string; name: string; price: number; was: number | null; render?: string; photo?: string; alt: string }[];
}) {
    const rows = items
        .map((it) => ({ it, p: products.find((x) => x.id === it.id) }))
        .filter((r): r is { it: { id: string; note: string }; p: NonNullable<(typeof products)[number]> } => Boolean(r.p));
    if (rows.length === 0) return null;

    // الخصم بيتحسب من السعر القديم المخزّن، ومش بنخترع نسبة ولا عدّاد
    const off = (p: { price: number; was: number | null }) =>
        p.was && p.was > p.price ? Math.round(((p.was - p.price) / p.was) * 100) : 0;
    const [lead, ...rest] = rows;
    const leadPct = off(lead.p);

    return (
        <section className="rk-off" aria-label={title || 'العروض'}>
            <div className={'rk-off-head' + (leadPct > 0 ? ' has-fig' : '')}>
                <span className="rk-off-copy">
                    <span className="rk-off-kick">عرض</span>
                    <h2 className="rk-off-title">{title || 'عروض الأسبوع'}</h2>
                    <span className="rk-off-on">{lead.p.name}</span>
                </span>
                {leadPct > 0 ? (
                    <span className="rk-off-fig" aria-label={`خصم ${leadPct} في المية`}>
                        <i>٪</i>
                        {leadPct}
                    </span>
                ) : null}
            </div>

            <div className="rk-off-row">
                <Link to={'/product/' + lead.p.slug} className="rk-off-card is-lead">
                    {ribbon ? <span className="rk-off-ribbon" aria-hidden="true" /> : null}
                    <span className="rk-off-pic">
                        <Tile src={lead.p.render || lead.p.photo} alt={lead.p.alt} />
                    </span>
                    <span className="rk-off-body">
                        {leadPct > 0 ? <span className="rk-off-chip">وفّر {leadPct}٪</span> : null}
                        <b>{lead.p.name}</b>
                        <span className="rk-off-prices">
                            <em>{money(lead.p.price)} ج.م</em>
                            {lead.p.was && lead.p.was > lead.p.price ? <s>{money(lead.p.was)} ج.م</s> : null}
                        </span>
                        {lead.it.note ? <span className="rk-off-note">{lead.it.note}</span> : null}
                    </span>
                </Link>

                {rest.map(({ it, p }, i) => (
                    <Link key={it.id + i} to={'/product/' + p.slug} className="rk-off-card">
                        <span className="rk-off-pic">
                            <Tile src={p.render || p.photo} alt={p.alt} />
                        </span>
                        <span className="rk-off-body">
                            <b>{p.name}</b>
                            <span className="rk-off-prices">
                                <em>{money(p.price)} ج.م</em>
                                {p.was && p.was > p.price ? <s>{money(p.was)} ج.م</s> : null}
                            </span>
                            {it.note ? <span className="rk-off-note">{it.note}</span> : null}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/* شريط منتجات يتحكم فيه من اللوحة: العروض أو قسم موسمي */
function Strip({
    title,
    body,
    items,
    products,
    tone,
}: {
    title: string;
    body?: string;
    items: { id: string; note: string }[];
    products: { id: string; slug: string; name: string; price: number; render?: string; photo?: string; alt: string; colorway: { field: string; ink: string; glow: string } }[];
    tone: 'offer' | 'season';
}) {
    const rows = items
        .map((it) => ({ it, p: products.find((x) => x.id === it.id) }))
        .filter((r): r is { it: { id: string; note: string }; p: NonNullable<(typeof products)[number]> } => Boolean(r.p));
    if (rows.length === 0) return null;
    return (
        <section className={'rk-strip rk-strip-' + tone} aria-label={title}>
            {title ? <h2 className="rk-h3 rk-strip-h">{title}</h2> : null}
            {body ? <p className="rk-strip-body">{body}</p> : null}
            <div className="rk-cloudgrid rk-cloudgrid-home">
                {rows.map(({ it, p }, i) => (
                    <Link
                        key={it.id + i}
                        to={'/product/' + p.slug}
                        className="rk-gcard"
                        style={{ background: p.colorway.field, '--field': p.colorway.field, '--ink': p.colorway.ink, '--glow': p.colorway.glow } as React.CSSProperties}
                    >
                        <span className="rk-gcard-media">
                            <span className="rk-gcard-img">
                                <Tile src={p.render || p.photo} alt={p.alt} />
                            </span>
                        </span>
                        <span className="rk-gcard-foot">
                            <span className="rk-gcard-name">{p.name}</span>
                            <span className="rk-gcard-price">
                                {money(p.price)} <i>ج.م</i>
                            </span>
                            {it.note ? <span className="rk-gcard-note">{it.note}</span> : null}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/* ---------- wishlist ---------- */

function WishlistPage() {
    const xmasWish = useXmas();
    const { products, loading } = useCatalogue();
    const wish = useWishlist();
    const saved = products.filter((p) => wish.ids.includes(p.id));

    return (
        <>
            <Head />
            <section className="rk-wish" dir="rtl">
                <div className="rk-wish-head">
                    <h1>المفضلة</h1>
                    <span>{saved.length ? `${saved.length} منتج` : ''}</span>
                </div>

                {saved.length === 0 ? (
                    <div className="rk-wish-empty">
                        <p>مفيش حاجة محفوظة لسه.</p>
                        <span>دوس على القلب في أي منتج وهتلاقيه هنا.</span>
                        <Link to="/shop" className="rk-wish-btn">
                            اتفرج على المنتجات
                        </Link>
                    </div>
                ) : (
                    <div className="rk-cloudgrid rk-wishgrid">
                        {saved.map((p) => (
                            <div
                                key={p.id}
                                className="rk-gcard rk-wishcard"
                                style={{ background: p.colorway.field, '--ink': p.colorway.ink } as React.CSSProperties}
                            >
                                <button
                                    type="button"
                                    className="rk-wish-x"
                                    aria-label={`شيل ${p.name} من المفضلة`}
                                    onClick={() => wish.remove(p.id)}
                                >
                                    <HeartIcon on />
                                </button>
                                <Link to={'/product/' + p.id} className="rk-wish-link">
                                    <span className="rk-gcard-img">
                                        <Tile src={p.render || p.photo} alt={p.alt} />
                                    </span>
                                    <span className="rk-gcard-foot">
                                        <span className="rk-gcard-name">{p.name}</span>
                                        <span className="rk-gcard-price">
                                            {money(p.price)} <i>ج.م</i>
                                        </span>
                                    </span>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
                {loading && <p className="rk-pg-loading">بنحمّل المفضلة…</p>}
            </section>
        </>
    );
}

/* ---------- unknown route ---------- */

function NotFound() {
    return (
        <>
            <Head />
            <section className="rk-nf" dir="rtl">
                <p className="rk-nf-code">404</p>
                <h1 className="rk-nf-title">الصفحة مش موجودة</h1>
                <p className="rk-nf-sub">
                    يمكن الرابط قديم أو فيه حرف غلط. دي كل حاجة في المتجر دلوقتي.
                </p>
                <div className="rk-nf-actions">
                    <Link to="/shop" className="rk-nf-primary">
                        كل المنتجات
                    </Link>
                    <Link to="/" className="rk-nf-second">
                        الرئيسية
                    </Link>
                </div>
            </section>
        </>
    );
}

/* ---------- product ---------- */

export /* ---------- product gallery ----------
   One fixed frame, photos stacked inside it, so changing photo never moves the
   page. RTL: the right arrow goes back, the left one goes forward. */
type GalItem = { t: 'image' | 'video'; url: string; alt: string; poster?: string };

function Gallery({ items, alt }: { items: GalItem[]; alt: string }) {
    const [at, setAt] = useState(0);
    /* الفيديو بيتركّب في الصفحة بس لما يتفتح، وقبل كده صورة غلاف وزرار تشغيل */
    const [play, setPlay] = useState<number | null>(null);
    const startX = useRef<number | null>(null);
    const many = items.length > 1;
    const go = (k: number) => {
        setPlay(null);
        setAt(((k % items.length) + items.length) % items.length);
    };
    const step = (d: number) => go(at + d);
    return (
        <div className="rk-gal">
            <div
                className="rk-gal-frame"
                onTouchStart={(e) => {
                    startX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                    const x0 = startX.current;
                    startX.current = null;
                    const x1 = e.changedTouches[0]?.clientX;
                    if (x0 === null || x1 === undefined) return;
                    const dx = x1 - x0;
                    if (Math.abs(dx) < 40) return;
                    step(dx > 0 ? -1 : 1);
                }}
            >
                {items.map((it, k) =>
                    it.t === 'image' ? (
                        <img
                            key={it.url}
                            src={it.url}
                            alt={k === 0 ? alt : it.alt}
                            className={k === at ? 'is-on' : ''}
                            draggable={false}
                            loading={k === 0 ? 'eager' : 'lazy'}
                        />
                    ) : (
                        <div key={it.url} className={'rk-gal-vid' + (k === at ? ' is-on' : '')}>
                            {play === k ? (
                                <video src={it.url} poster={it.poster} controls autoPlay playsInline preload="none" />
                            ) : (
                                <button
                                    type="button"
                                    className="rk-gal-vplay"
                                    aria-label="شغّل فيديو المنتج"
                                    onClick={() => {
                                        setAt(k);
                                        setPlay(k);
                                    }}
                                >
                                    {it.poster ? <img src={it.poster} alt="" loading="lazy" /> : <span className="rk-gal-vblank" />}
                                    <span className="rk-gal-vbtn" aria-hidden="true">
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M8 5.5v13l11-6.5z" />
                                        </svg>
                                    </span>
                                </button>
                            )}
                        </div>
                    ),
                )}
                {many && (
                    <>
                        <button type="button" className="rk-gal-arrow rk-gal-back" aria-label="السابق" onClick={() => step(-1)}>
                            ›
                        </button>
                        <button type="button" className="rk-gal-arrow rk-gal-fwd" aria-label="التالي" onClick={() => step(1)}>
                            ‹
                        </button>
                    </>
                )}
            </div>
            {many && (
                <div className="rk-gal-thumbs" role="tablist" aria-label="صور وفيديو المنتج">
                    {items.map((it, k) => (
                        <button
                            key={it.url}
                            type="button"
                            role="tab"
                            aria-selected={k === at}
                            aria-label={it.t === 'video' ? 'فيديو المنتج' : `صورة ${k + 1}`}
                            className={k === at ? 'is-on' : ''}
                            onClick={() => go(k)}
                        >
                            {it.t === 'image' ? (
                                <img src={it.url} alt="" loading="lazy" draggable={false} />
                            ) : (
                                <span className="rk-gal-tvid">
                                    {it.poster ? <img src={it.poster} alt="" loading="lazy" draggable={false} /> : <span className="rk-gal-vblank" />}
                                    <i aria-hidden="true">▶</i>
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/* «عميل شاف ده كمان شاف»: نفس الفئة، من نفس قايمة المنتجات المحمّلة (استعلام
   واحد)، والشبكة نفسها ما بتترسمش غير لما تقرب من الشاشة. */
function Related({ p }: { p: ProductView }) {
    const { products } = useCatalogue();
    const reviewRows = useReviews();
    const scoreMap = useMemo(() => scores(reviewRows), [reviewRows]);
    const [show, setShow] = useState(false);
    const host = useRef<HTMLElement | null>(null);
    const items = useMemo(() => products.filter((x) => x.id !== p.id && x.cat === p.cat).slice(0, 4), [products, p]);
    useEffect(() => {
        const el = host.current;
        if (!el || show) return;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setShow(true);
                });
            },
            { rootMargin: '320px 0px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [show, items.length]);
    if (items.length === 0) return null;
    return (
        <section className="rk-cloud rk-cloud-tight" ref={host}>
            <div className="rk-cloudhead">
                <h2 className="rk-h3">عميل شاف ده كمان شاف</h2>
                <span className="rk-caps">{items.length} منتجات</span>
            </div>
            <div className={show ? 'rk-cloudgrid' : 'rk-cloudgrid rk-cloud-wait'}>
                {show
                    ? items.map((x, i) => (
                          <Link
                              key={x.id}
                              to={'/product/' + x.id}
                              className="rk-gcard"
                              style={
                                  {
                                      background: x.colorway.field,
                                      '--field': x.colorway.field,
                                      '--ink': x.colorway.ink,
                                      '--d': i * 45 + 'ms',
                                  } as React.CSSProperties
                              }
                          >
                              <span className="rk-gcard-media">
                                  <CardMedia p={x} />
                              </span>
                              <span className="rk-gcard-foot">
                                  <span className="rk-gcard-name">{x.name}</span>
                                  {scoreMap.get(x.id) ? (
                                      <span className="rk-gcard-rate">
                                          <Stars value={scoreMap.get(x.id)!.avg} size={11} />
                                          <i>{scoreMap.get(x.id)!.count}</i>
                                      </span>
                                  ) : (
                                      <span className="rk-gcard-rate is-blank" aria-hidden="true" />
                                  )}
                                  <span className="rk-gcard-price">
                                      {money(x.price)} <i>ج.م</i>
                                  </span>
                              </span>
                          </Link>
                      ))
                    : null}
            </div>
        </section>
    );
}

function ProductPage({ id }: { id: string }) {
    const cart = useCart();
    const wish = useWishlist();
    const { products, categories } = useCatalogue();
    const { product, loading } = useProduct(id);
    const p = useMemo(() => (product ? toView(product, categories) : null), [product, categories]);
    const variantRows = p && p.variantRows.length ? p.variantRows : [{ id: 'one', label: p ? p.size : '', price: null, stock: null }];
    const [variant, setVariant] = useState('');
    const [qty, setQty] = useState(1);
    useEffect(() => {
        if (variantRows[0] && variantRows[0].label) setVariant(variantRows[0].label);
    }, [variantRows[0] && variantRows[0].label]);
    const reviewRows = useReviews();
    const mine = useMemo(() => (p ? forProduct(reviewRows, p.id) : []), [reviewRows, p]);
    const score: Score | null = mine.length
        ? { avg: mine.reduce((sum, r) => sum + r.stars, 0) / mine.length, count: mine.length }
        : null;

    if (!p) {
        return (
            <>
                <Head />
                <p className="rk-pg-loading">{loading ? 'بنحمّل المنتج…' : 'المنتج مش موجود.'}</p>
            </>
        );
    }

    /* المقاس المختار هو اللي بيحدد السعر والمخزون */
    const picked = variantRows.find((v) => v.label === variant) ?? variantRows[0];
    const unit = picked && picked.price ? picked.price : p.price;
    const pstock = picked && typeof picked.stock === 'number' ? picked.stock : p.stock;

    /* الجاليري: صورة المنتج الأساسية الأول، وبعدها اللي مرفوع من اللوحة بالترتيب،
       والفيديو في مكانه. أي لينك مكرر بيتشال. */
    const gallery: GalItem[] = [];
    const seen = new Set<string>();
    const push = (item: GalItem) => {
        if (!item.url || seen.has(item.url)) return;
        seen.add(item.url);
        gallery.push(item);
    };
    push({ t: 'image', url: pdpRenders[p.id] || p.render || p.photo, alt: p.alt });
    if (p.photo && p.photo !== p.render) push({ t: 'image', url: p.photo, alt: p.name });
    (p.media || []).forEach((m) => push({ t: m.t, url: m.url, alt: p.name, poster: m.poster }));

    return (
        <>
            <Head />
            <section
                className="rk-pdp"
                style={
                    {
                        '--field': p.colorway.field || FALLBACK_FIELD,
                        '--ink': p.colorway.ink || FALLBACK_INK,
                        '--glow': p.colorway.glow || FALLBACK_INK,
                    } as React.CSSProperties
                }
            >
                <div className="rk-pdp-top">
                    <Link to="/" className="rk-pdp-back">
                        → المتجر
                    </Link>
                    <span className="rk-pdp-cat">{p.catLabel}</span>
                </div>

                <div className="rk-pdp-card rk-pdp-gal">
                    <Gallery alt={p.alt} items={gallery} />
                </div>

                <div className="rk-pdp-card">
                    <h1 className="rk-pdp-name">{p.name}</h1>
                    <div className="rk-pdp-pricerow">
                        <span className="rk-pdp-price">
                            {money(unit)} <i>ج.م</i>
                        </span>
                        {p.was && unit === p.price && (
                            <s className="rk-pdp-was">
                                {money(p.was)} ج.م
                            </s>
                        )}
                        {p.was && unit === p.price && <em className="rk-pdp-off">خصم {Math.round((1 - p.price / p.was) * 100)}%</em>}
                    </div>
                    <div className="rk-pdp-meta">
                        {score ? (
                            <a className="rk-pdp-rate" href="#reviews">
                                <Stars value={score.avg} size={14} />
                                <b>{score.avg.toFixed(1)}</b>
                                <span>{score.count} مراجعة</span>
                            </a>
                        ) : null}
                        {stockOf(pstock).label ? (
                            <span className="rk-pdp-stock" data-t={stockOf(pstock).tone}>
                                {stockOf(pstock).label}
                            </span>
                        ) : null}
                    </div>
                    <button
                        type="button"
                        className="rk-pdp-heart"
                        aria-pressed={wish.has(p.id)}
                        onClick={() => wish.toggle(p.id)}
                    >
                        <HeartIcon on={wish.has(p.id)} />
                        <span>{wish.has(p.id) ? 'في المفضلة' : 'حفظ في المفضلة'}</span>
                    </button>
                </div>

                {variantRows.length > 1 && (
                    <div className="rk-pdp-card">
                        <p className="rk-pdp-lab">{p.variantLabel || 'الحجم'}</p>
                        <div className="rk-pdp-vars" role="group" aria-label={p.variantLabel || 'الحجم'}>
                            {variantRows.map((v) => (
                                <button
                                    key={v.id}
                                    type="button"
                                    aria-pressed={variant === v.label}
                                    data-out={typeof v.stock === 'number' && v.stock <= 0 ? '1' : undefined}
                                    onClick={() => setVariant(v.label)}
                                >
                                    <span>{v.label}</span>
                                    {v.price && v.price !== p.price ? <i>{money(v.price)} ج.م</i> : null}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="rk-pdp-card">
                    <div className="rk-pdp-rows">
                        {p.facts
                            .filter((f) => f.label !== 'الحجم' && f.value !== p.size)
                            .map((f) => (
                                <div className="rk-pdp-r" key={f.label}>
                                    <span>{f.label}</span>
                                    <b>{f.value}</b>
                                </div>
                            ))}
                        <div className="rk-pdp-r">
                            <span>الشحن</span>
                            <b>
                                {SHIPPING} ج.م
                            </b>
                        </div>
                        <div className="rk-pdp-r">
                            <span>الدفع</span>
                            <b>عند الاستلام أو بالكارت</b>
                        </div>
                        <div className="rk-pdp-r">
                            <span>الكمية</span>
                            <span className="rk-pdp-qty">
                                <button type="button" aria-label="قلل الكمية" onClick={() => setQty((n) => Math.max(1, n - 1))}>
                                    <Ico name="minus" />
                                </button>
                                <span>{qty}</span>
                                <button type="button" aria-label="زيد الكمية" onClick={() => setQty((n) => n + 1)}>
                                    <Ico name="plus" />
                                </button>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="rk-pdp-buy">
                    <span className="rk-pdp-buyprice">
                        {money(unit * qty)} <i>ج.م</i>
                    </span>
                    <button
                        type="button"
                        className="rk-pdp-cta"
                        disabled={stockOf(pstock).out}
                        onClick={() => {
                            cart.add(p.id, variant, qty, picked && picked.price ? picked.price : null);
                            go('/cart');
                        }}
                    >
                        <span>{stockOf(pstock).out ? 'خلص' : 'ضيف للسلة'}</span>
                        <Ico name="bag" />
                    </button>
                    <button
                        type="button"
                        className="rk-pdp-cta2"
                        disabled={stockOf(pstock).out}
                        onClick={() => {
                            cart.add(p.id, variant, qty, picked && picked.price ? picked.price : null);
                            go('/checkout');
                        }}
                    >
                        اشتري الآن
                    </button>
                </div>

                <div className="rk-pdp-copy">
                    <p className="rk-pdp-short">{p.short}</p>
                    {p.long && p.long !== p.short ? <p className="rk-pdp-long">{p.long}</p> : null}
                </div>

                {score ? (
                    <div className="rk-pdp-card rk-rev" id="reviews">
                        <div className="rk-rev-head">
                            <h2>المراجعات</h2>
                            <div className="rk-rev-sum">
                                <b>{score.avg.toFixed(1)}</b>
                                <Stars value={score.avg} size={15} />
                                <span>{score.count} مراجعة</span>
                            </div>
                        </div>
                        <ul className="rk-rev-list">
                            {mine.slice(0, 8).map((r) => (
                                <li key={r.id}>
                                    <div className="rk-rev-top">
                                        <b>{r.name || 'عميل'}</b>
                                        <Stars value={r.stars} size={12} />
                                        <time dateTime={r.created_at}>
                                            {new Date(r.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </time>
                                    </div>
                                    {r.body ? <p>{r.body}</p> : null}
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
            </section>

            <Related p={p} />

            <HCards />

        </>
    );
}

/* ---------- cart, as a panel over the page ---------- */

export function CartPanel() {
    const xmasCart = useXmas();
    const cart = useCart();
    const { byId } = useCatalogue();
    const [placed, setPlaced] = useState(false);

    const rows = cart.lines
        .map((line) => {
            const product = byId(line.id);
            return product ? { line, product } : null;
        })
        .filter((row): row is { line: { id: string; variant: string; qty: number; price?: number | null }; product: Product } => row !== null);

    const subtotal = rows.reduce((sum, r) => sum + lineUnit(r.line, r.product.price) * r.line.qty, 0);
    const shipping = rows.length === 0 ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const pieces = rows.reduce((n, r) => n + r.line.qty, 0);

    return (
        <div className="rk-cartlayer">
            <Link to="/" className="rk-scrim" aria-label="اقفل السلة" />
            <aside className="rk-panel" role="dialog" aria-modal="true" aria-label="السلة">
                <div className="rk-panelhead">
                    <h2>
                        السلة {pieces > 0 && <span>{pieces} قطعة</span>}
                    </h2>
                    <Link to="/" className="rk-panelclose" aria-label="اقفل السلة">
                        <Ico name="close" />
                    </Link>
                </div>

                {rows.length === 0 ? (
                    <div className="rk-pempty">
                        <img src={mascot} alt="" loading="lazy" decoding="async" />
                        <p className="rk-pemptytitle">السلة فاضية لسه</p>
                        <p className="rk-plede">اختار حاجة من المتجر، وهتلاقيها هنا.</p>
                        <Link to="/" className="rk-pill rk-pill-dark">
                            اتفرج على المنتجات
                        </Link>
                    </div>
                ) : (
                    <>
                        <ul className="rk-plines">
                            {rows.map(({ line, product }) => (
                                <li key={line.id + line.variant}>
                                    <img src={product.photo} alt={product.alt} loading="lazy" decoding="async" />
                                    <div className="rk-plinebody">
                                        <span className="rk-caps">{product.catLabel}</span>
                                        <b>{product.name}</b>
                                        <i>{line.variant}</i>
                                        <span className="rk-plprice">{money(lineUnit(line, product.price) * line.qty)} ج.م</span>
                                    </div>
                                    <div className="rk-pqty rk-pqty-sm">
                                        <button type="button" aria-label="قلل" onClick={() => cart.setQty(line.id, line.variant, line.qty - 1)}>
                                            <Ico name="minus" />
                                        </button>
                                        <span>{line.qty}</span>
                                        <button type="button" aria-label="زيد" onClick={() => cart.setQty(line.id, line.variant, line.qty + 1)}>
                                            <Ico name="plus" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>


                        <div className="rk-psum">
                            <div>
                                <span>الإجمالي الفرعي</span>
                                <b>{money(subtotal)} ج.م</b>
                            </div>
                            <div>
                                <span>الشحن</span>
                                <b>{shipping === 0 ? 'مجاني' : money(shipping) + ' ج.م'}</b>
                            </div>
                            <div className="rk-ptotal">
                                <span>الإجمالي</span>
                                <b>{money(total)} ج.م</b>
                            </div>
                        </div>

                        {placed ? (
                            <div className="rk-pdone">
                                <b>اتسجل الأوردر</b>
                                <p className="rk-plede">هنكلمك قبل التسليم لتأكيد التوصيل.</p>
                                <Link to="/" className="rk-pill rk-pill-dark">
                                    ارجع للمتجر
                                </Link>
                            </div>
                        ) : (
                            <Link to="/checkout" className="rk-bar">
                                <span>إتمام الطلب</span>
                            </Link>
                        )}
                        <Link to="/" className="rk-pkeep">
                            أكمل تسوّق
                        </Link>
                    </>
                )}
            </aside>
        </div>
    );
}

/* ---------- مستشار YOKA: a chat that recommends from the catalogue ----------
   Everything here runs in the browser against the products already loaded:
   no key, no request, no waiting. Her words pick the concern, the concern
   picks the products, and every reason is written for that concern. */

const GREETING = 'أهلاً بيكي في مستشار YOKA. قوليلي مشكلتك في البشرة أو الشعر بأي كلام عادي، وأنا أرشحلك من اللي عندنا.';
const CHIPS: string[] = ['جفاف', 'حبوب', 'تصبغات', 'هالات سودة', 'بشرة دهنية'];

type ChatMsg = { id: number; who: 'bot' | 'me'; text: string; picks?: { id: string; why: string }[] };

function ConsultPage() {
    const cart = useCart();
    const { byId, products } = useCatalogue();
    const [msgs, setMsgs] = useState<ChatMsg[]>([{ id: 0, who: 'bot', text: GREETING }]);
    const [input, setInput] = useState('');
    const [seen, setSeen] = useState<Concern[]>([]);
    const [typing, setTyping] = useState(false);
    const turn = useRef(0);
    const [sheet, setSheet] = useState(false);
    const [step, setStep] = useState(0);
    const [ans, setAns] = useState<{ skin?: Skin; goal?: Goal; budget?: Budget }>({});
    const log = useRef<HTMLDivElement | null>(null);
    const nextId = useRef(1);

    useEffect(() => {
        const el = log.current;
        if (!el) return;
        const toEnd = () => {
            window.scrollTo(0, document.documentElement.scrollHeight);
        };
        toEnd();
        const t = window.setTimeout(toEnd, 160);
        const inner = el.firstElementChild;
        const ro = inner ? new ResizeObserver(toEnd) : null;
        if (inner && ro) ro.observe(inner);
        return () => {
            window.clearTimeout(t);
            ro?.disconnect();
        };
    }, [msgs, sheet, step]);

    const push = (m: Omit<ChatMsg, 'id'>) => setMsgs((v) => [...v, { ...m, id: nextId.current++ }]);

    const send = async (raw?: string) => {
        const text = (raw ?? input).trim();
        if (!text) return;
        push({ who: 'me', text });
        setInput('');
        turn.current += 1;
        const facts = read(text);
        const found = facts.concerns;
        // the rule engine is always kept warm: it answers if the model does not
        const rule = (cs: Concern[]) => {
            if (cs.length === 0) return replyTo([]);
            const all = [...seen];
            cs.forEach((c) => {
                if (!all.includes(c)) all.push(c);
            });
            setSeen(all);
            const asked = cs.length === 1 && all.length > 1 ? [cs[0], ...all.filter((c) => c !== cs[0])] : cs;
            return replyTo(asked);
        };
        const local = compose(facts, { turn: turn.current, text, rule });
        if (modelReady()) {
            setTyping(true);
            const history: Turn[] = [...msgs.map((m) => ({ who: m.who, text: m.text })), { who: 'me' as const, text }];
            const answer = await askModel(
                history,
                products.map((p) => ({ id: p.id, name: p.name, price: p.price, blurb: p.blurb ?? '' }))
            );
            setTyping(false);
            if (answer) {
                const picks = answer.ids.map((id) => ({ id, why: byId(id)?.blurb ?? '' }));
                push({ who: 'bot', text: answer.text, picks });
                return;
            }
        }
        push({ who: 'bot', text: local.lead, picks: local.picks });
        if (local.note) push({ who: 'bot', text: local.note });
    };

    const reset = () => {
        setMsgs([{ id: 0, who: 'bot', text: GREETING }]);
        setSeen([]);
        setTyping(false);
        turn.current = 0;
        setInput('');
        setSheet(false);
        setStep(0);
        setAns({});
    };

    const answer = (patch: { skin?: Skin; goal?: Goal; budget?: Budget }) => {
        const next = { ...ans, ...patch };
        setAns(next);
        if (step < 2) {
            setStep(step + 1);
            return;
        }
        const skin = next.skin as Skin;
        const goal = next.goal as Goal;
        const budget = next.budget as Budget;
        const prices: Record<string, number> = {};
        products.forEach((p) => {
            prices[p.id] = p.price;
        });
        const res = consult(skin, goal, budget, prices);
        const skinLabel = SKINS.find((s) => s.id === skin)?.label ?? '';
        const goalLabel = GOALS.find((g) => g.id === goal)?.label ?? '';
        const budgetLabel = BUDGETS.find((b) => b.id === budget)?.label ?? '';
        push({ who: 'me', text: `بشرتي ${skinLabel}، ومحتاجة ${goalLabel}، والميزانية ${budgetLabel}.` });
        if (res.picks.length > 0) {
            push({
                who: 'bot',
                text: `تمام، ${goalLabel} لبشرة ${skinLabel}، دي أقرب حاجة عندنا:`,
                picks: res.picks,
            });
        } else {
            const alt = res.outside ? byId(res.outside.id) : undefined;
            const inBudget = budget === 'any' ? '' : 'جوه الميزانية دي ';
            push({
                who: 'bot',
                text:
                    `مفيش حاجة في السبعة ${inBudget}تناسب بشرة ${skinLabel} مع ${goalLabel}، ومش هحطلك حاجة غلط.` +
                    (alt ? ` أقرب حاجة لطلبك ${alt.name} بـ ${money(alt.price)} ج.م، بس دي فوق الميزانية اللي حددتيها.` : '') +
                    (alt ? ' جربي تاني بميزانية أوسع أو هدف مختلف.' : ' جربي هدف تاني، أو شوفي كل المنتجات.'),
            });
        }
        setSheet(false);
        setStep(0);
        setAns({});
    };

    const QS = [
        { q: 'نوع بشرتك؟', opts: SKINS.map((s) => ({ id: s.id, label: s.label, hint: s.hint })), key: 'skin' as const },
        { q: 'محتاجة إيه؟', opts: GOALS.map((g) => ({ id: g.id, label: g.label, hint: g.hint })), key: 'goal' as const },
        { q: 'الميزانية؟', opts: BUDGETS.map((b) => ({ id: b.id, label: b.label, hint: b.hint })), key: 'budget' as const },
    ];
    const now = QS[step];

    return (
        <>
            <div className="rk-note">المستشار مش تشخيص طبي</div>
            <Head />
            <section className={"rk-cons" + (sheet ? " is-sheet" : "")}>
                <div className="rk-cons-top">
                    <Link to="/" className="rk-cons-back">
                        → المتجر
                    </Link>
                    {msgs.length > 1 && (
                        <button type="button" className="rk-cons-reset" onClick={reset}>
                            جربي تاني
                        </button>
                    )}
                </div>

                <div className="rk-cons-log" ref={log}>
                    <div className="rk-cons-login">
                    {msgs.map((m) => (
                        <React.Fragment key={m.id}>
                            <div className={'rk-msg ' + (m.who === 'me' ? 'rk-msg-me' : 'rk-msg-bot')}>{m.text}</div>
                            {m.picks && m.picks.length > 0 && (
                                <div className="rk-cons-picks">
                                    {m.picks.map((pick) => {
                                        const pr = byId(pick.id);
                                        if (!pr) return null;
                                        const inCart = cart.lines.some((l) => l.id === pr.id);
                                        return (
                                            <div className="rk-cons-card" key={pick.id}>
                                                <Link to={'/product/' + pr.id} className="rk-cons-pic">
                                                    <Tile src={pdpRenders[pr.id] || pr.render} alt={pr.alt} />
                                                </Link>
                                                <div className="rk-cons-body">
                                                    <Link to={'/product/' + pr.id} className="rk-cons-name">
                                                        {pr.name}
                                                    </Link>
                                                    <span className="rk-cons-price">
                                                        {money(pr.price)} <i>ج.م</i>
                                                    </span>
                                                    <p className="rk-cons-why">{pick.why}</p>
                                                    <button
                                                        type="button"
                                                        className="rk-cons-add"
                                                        data-on={inCart ? '1' : '0'}
                                                        onClick={() => cart.add(pr.id, pr.variants[0] || pr.size, 1)}
                                                    >
                                                        {inCart ? 'في السلة ✓' : 'ضيف للسلة'}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </React.Fragment>
                    ))}
                    {typing && <div className="rk-msg rk-msg-bot rk-msg-typing">بكتب…</div>}
                    {msgs.length === 1 && (
                        <button type="button" className="rk-cons-shortcut" onClick={() => setSheet(true)}>
                            مش عارفة أكتب؟ جاوبي ٣ أسئلة
                        </button>
                    )}
                    </div>
                </div>

                {sheet ? (
                    <div className="rk-cons-sheet">
                        <div className="rk-cons-bar" aria-hidden="true">
                            {[0, 1, 2].map((i) => (
                                <span key={i} className={i <= step ? 'is-on' : ''} />
                            ))}
                        </div>
                        <p className="rk-cons-step">سؤال {step + 1} من ٣</p>
                        <h2 className="rk-cons-q">{now.q}</h2>
                        <div className="rk-cons-opts">
                            {now.opts.map((o) => (
                                <button
                                    key={o.id}
                                    type="button"
                                    className="rk-cons-opt"
                                    onClick={() => answer({ [now.key]: o.id } as { skin?: Skin; goal?: Goal; budget?: Budget })}
                                >
                                    <span>
                                        {o.label}
                                        {o.hint ? <small>{o.hint}</small> : null}
                                    </span>
                                    <i aria-hidden="true">‹</i>
                                </button>
                            ))}
                        </div>
                        <div className="rk-cons-sheetnav">
                            <button
                                type="button"
                                className="rk-cons-stepbtn"
                                onClick={() => (step === 0 ? setSheet(false) : setStep(step - 1))}
                            >
                                → رجوع
                            </button>
                            <span>الأسئلة بتوصل لنفس النتيجة، بس أسرع</span>
                        </div>
                    </div>
                ) : (
                    <div className="rk-cons-compose">
                        <div className="rk-cons-chips">
                            {CHIPS.map((c) => (
                                <button key={c} type="button" onClick={() => send(c)}>
                                    {c}
                                </button>
                            ))}
                        </div>
                        <form
                            className="rk-cons-form"
                            onSubmit={(e) => {
                                e.preventDefault();
                                send();
                            }}
                        >
                            <input
                                className="rk-cons-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="اكتبي مشكلتك…"
                                aria-label="رسالتك للمستشار"
                                enterKeyHint="send"
                            />
                            <button type="submit" className="rk-cons-send" aria-label="ابعت" disabled={!input.trim()}>
                                ↑
                            </button>
                        </form>
                    </div>
                )}
            </section>
        </>
    );
}

/* نصوص المتجر الثابتة بتيجي من المحتوى، عشان تتعدل من اللوحة مش من الكود */
function TrustRow() {
    const { texts } = useContent();
    return (
        <ul className="rk-trust">
            {texts.trust.map(([t, n], i) => (
                <li key={i}>
                    <b>{t}</b>
                    <i>{n}</i>
                </li>
            ))}
        </ul>
    );
}

const CARD_LINKS = ['/about', '/shipping', '/faq'];

function HCards() {
    const { texts } = useContent();
    return (
        <section className="rk-hcards" aria-label="قبل ما تشتري">
            {texts.cards.slice(0, 3).map((c, i) => (
                <Link key={i} to={CARD_LINKS[i] || '/about'} className="rk-hcard">
                    <b>{c.t}</b>
                    <span>{c.s}</span>
                </Link>
            ))}
        </section>
    );
}

/* ---------- routing ---------- */

export function View() {
    const path = usePath();
    const xmas = useXmas();
    const winter = xmas && path !== '/admin';
    // catalogue resolves async, so blocks that only exist once products arrive
    // (the essentials row) must be re-observed when the data lands; the key
    // change re-runs the observer and never un-hides anything already shown.
    const { products: allProducts, categories: allCats } = useCatalogue();
    useReveal(path + ':' + allProducts.length + ':' + allCats.length);

    useEffect(() => {
        if (path !== '/cart') window.scrollTo(0, 0);
    }, [path]);

    const productMatch = /^\/product\/([^/?#]+)/.exec(path);
    const productName = productMatch ? allProducts.find((x) => x.id === productMatch[1])?.name : undefined;
    const content = useContent();
    useMeta(path, { productName, doc: content.docs[path] });

    let page: React.ReactNode = <Home />;
    if (path === '/' || path === '') page = <Home />;
    else if (path === '/wishlist') page = <WishlistPage />;
    else if (path === '/consult') page = <ConsultPage />;
    else if (path === '/admin') page = <AdminPage />;
    else if (path === '/cart') page = (
        <>
            <Home />
            <CartPanel />
        </>
    );
    else if (path === '/shop') page = <Shop />;
    else if (path === '/checkout') page = <CheckoutPage />;
    else if (DOC_SLUGS.includes(path)) page = <StorePage slug={path} />;
    else {
        const m = /^\/product\/([^/?#]+)/.exec(path);
        if (m) page = <ProductPage id={m[1]} />;
        else page = <NotFound />;
    }

    return (
        <div className={'rk-route' + (winter ? ' is-xmas' : '')} key={path}>
            {page}
            {path === '/checkout' || path === '/consult' || path === '/admin' ? null : <Footer path={path} />}
        </div>
    );
}
