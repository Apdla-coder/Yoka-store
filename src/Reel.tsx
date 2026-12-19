import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Closing, Link, go, usePath } from './kit';
import { BrandSeal } from './Brand';
import { useReveal } from './useReveal';
import { useCart } from './cart';
import { CATS, CAT_LABEL, FREE_OVER, PRODUCTS, SHIPPING, money, type Product } from './data';

import mascot from './photos/mascot.jpg';
import flatlay from './photos/flatlay.jpg';
import serumPhoto from './photos/serum.jpg';
import blushPhoto from './photos/blush.jpg';
import perfumePhoto from './photos/perfume.jpg';
import heroRender from './photos/render-hero.webp';
import renderSerum from './photos/render-serum.webp';
import renderBlush from './photos/render-blush.webp';

/* ---------- small drawn chrome ---------- */

function Ico({ name }: { name: 'bag' | 'close' | 'plus' | 'minus' }) {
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
    };
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {d[name]}
        </svg>
    );
}

const SLIDES = [
    { art: heroRender, alt: 'برطمان كريم يوكا بشخصية كرتونية على ستاند مضيء', word: ['روتينك', 'اليومي'], from: 'من 180 ج.م' },
    { art: renderSerum, alt: 'سيروم فيتامين سي على ستاند مضيء', word: ['سكين', 'كير'], from: 'من 260 ج.م' },
    { art: renderBlush, alt: 'بلاش وردي على ستاند مضيء', word: ['مكياج', 'وعطور'], from: 'من 220 ج.م' },
];

const CHROME = ['مكياج', 'سكين كير', 'عطور', 'العروض'];

let seenIntro = false;

function Head() {
    const { count } = useCart();
    return (
        <header className="rk-head">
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
            <Link to="/cart" className="rk-bag" aria-label={count > 0 ? 'السلة، فيها ' + count + ' قطعة' : 'السلة'}>
                <Ico name="bag" />
                {count > 0 && <b>{count}</b>}
            </Link>
        </header>
    );
}

/* ---------- home ---------- */

const TRUST = [
    ['توصيل لكل المحافظات', 'من 2 لـ 5 أيام'],
    ['الدفع عند الاستلام', 'أو بالكارت'],
    ['استبدال 14 يوم', 'لو المنتج مقفول'],
    ['شحن مجاني', 'فوق 600 ج.م'],
];

const FRAMES = [
    { photo: blushPhoto, alt: 'بلاش وردي', r: '-3.5deg' },
    { photo: perfumePhoto, alt: 'برفان زجاجي', r: '2.5deg' },
    { photo: serumPhoto, alt: 'سيروم فيتامين سي', r: '-1.5deg' },
    { photo: flatlay, alt: 'منتجات على قماش كريمي', r: '3deg' },
];

export function Home() {
    const [slide, setSlide] = useState(0);
    const [cat, setCat] = useState<'all' | Product['cat']>('all');
    const s = SLIDES[slide];

    /* ---- the opening moment: a short curtain, skipped when motion is off ---- */
    const [intro, setIntro] = useState(() => {
        if (typeof window === 'undefined' || seenIntro) return false;
        seenIntro = true;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [boot, setBoot] = useState(intro);
    useEffect(() => {
        if (!intro) return;
        const t = window.setTimeout(() => setIntro(false), 2000);
        return () => window.clearTimeout(t);
    }, [intro]);
    useEffect(() => {
        const t = window.setTimeout(() => setBoot(false), 2300);
        return () => window.clearTimeout(t);
    }, []);

    /* ---- hero carousel: drag with a finger or the mouse, snap on release ---- */
    const [drag, setDrag] = useState(0);
    const [held, setHeld] = useState(false);
    const press = useRef({ x: 0, y: 0, t: 0, on: false, moved: 0 });
    const clamp = (i: number) => Math.max(0, Math.min(SLIDES.length - 1, i));

    const onDown = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        press.current = { x: e.clientX, y: e.clientY, t: Date.now(), on: true, moved: 0 };
        setHeld(true);
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: React.PointerEvent) => {
        if (!press.current.on) return;
        const dx = e.clientX - press.current.x;
        const dy = e.clientY - press.current.y;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
            press.current.on = false;
            setHeld(false);
            setDrag(0);
            return;
        }
        press.current.moved = Math.max(press.current.moved, Math.abs(dx));
        setDrag(dx);
    };
    const onUp = (e: React.PointerEvent) => {
        if (!press.current.on) return;
        press.current.on = false;
        setHeld(false);
        const dx = e.clientX - press.current.x;
        const dt = Math.max(1, Date.now() - press.current.t);
        const flick = Math.abs(dx) / dt > 0.4;
        if (dx < -46 || (flick && dx < -16)) setSlide((i) => clamp(i + 1));
        else if (dx > 46 || (flick && dx > 16)) setSlide((i) => clamp(i - 1));
        setDrag(0);
    };
    const onClickCapture = (e: React.MouseEvent) => {
        if (press.current.moved > 10) {
            e.preventDefault();
            e.stopPropagation();
        }
    };
    const cloud = useMemo(() => PRODUCTS.filter((p) => cat === 'all' || p.cat === cat), [cat]);
    const hero = PRODUCTS.find((p) => p.best) || PRODUCTS[0];

    const goAll = () => {
        const el = document.getElementById('rk-all');
        if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    return (
        <>
            {intro && (
                <div className="rk-intro" aria-hidden="true">
                    <div className="rk-intro-in">
                        <span className="rk-intro-mark">
                            <BrandSeal size={46} />
                        </span>
                        <span className="rk-intro-word">
                            YOKA<i>STORE</i>
                        </span>
                        <span className="rk-intro-rule" />
                        <span className="rk-intro-sub">مستحضرات تجميل · القاهرة</span>
                    </div>
                </div>
            )}
            <div className="rk-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>
            <Head />

            <section
                className={'rk-hero' + (boot ? ' rk-hero-boot' : '')}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onClickCapture={onClickCapture}
            >
                <h1 className="rk-word" key={slide}>
                    <span>{s.word[0]}</span>
                    <em>{s.word[1]}</em>
                </h1>

                <div
                    className={'rk-track' + (held ? ' is-held' : '')}
                    style={{ transform: `translate3d(calc(${-slide * 100}% + ${drag}px), 0, 0)` }}
                >
                    {SLIDES.map((sl, i) => (
                        <div className="rk-slide" key={i} aria-hidden={i !== slide}>
                            <div className="rk-stage">
                                <img
                                    src={sl.art}
                                    alt={sl.alt}
                                    fetchPriority={i === 0 ? 'high' : 'auto'}
                                    loading={i === 0 ? 'eager' : 'lazy'}
                                    decoding="async"
                                    draggable={false}
                                />
                                <span className="rk-vig" aria-hidden="true" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="rk-herofoot">
                    <div className="rk-heroleft">
                        <button type="button" className="rk-pill rk-pill-light" onClick={goAll}>
                            اتفرج على المنتجات
                        </button>
                        <span className="rk-from">{s.from}</span>
                    </div>
                    <div className="rk-dots" role="group" aria-label="البانرات">
                        {SLIDES.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                className="rk-dot"
                                aria-label={'البانر ' + (i + 1)}
                                aria-pressed={i === slide}
                                onClick={() => setSlide(i)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            <section className="rk-band">
                <span className="rk-giantword" aria-hidden="true">
                    سكين كير
                </span>
                <div className="rk-pedestal" data-reveal="up">
                    <img src={hero.render} alt={hero.alt} loading="lazy" decoding="async" />
                </div>
                <div className="rk-bandfoot">
                    <div>
                        <span className="rk-caps">الأكثر طلباً</span>
                        <p className="rk-bandline">
                            {hero.name} · {money(hero.price)} ج.م
                        </p>
                    </div>
                    <Link to={'/product/' + hero.id} className="rk-pill rk-pill-dark">
                        شوف المنتج
                    </Link>
                </div>
            </section>

            <section className="rk-cloud" id="rk-all">
                <div className="rk-cloudhead">
                    <h2 className="rk-ghosttitle">المتجر</h2>
                    <span className="rk-caps">{cloud.length} منتجات</span>
                </div>
                <div className="rk-cloudgrid">
                    {cloud.map((p, i) => (
                        <Link
                            key={p.id}
                            to={'/product/' + p.id}
                            className="rk-thumb"
                            style={{ '--d': i * 45 + 'ms' } as React.CSSProperties}
                        >
                            <img src={p.photo} alt={p.alt} loading="lazy" decoding="async" />
                            <span className="rk-thumbcap">
                                {money(p.price)} <i>ج.م</i>
                            </span>
                        </Link>
                    ))}
                </div>
                <div className="rk-filters" role="group" aria-label="فلترة المنتجات">
                    <button type="button" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
                        كل حاجة
                    </button>
                    {CATS.filter((c) => c.id !== 'all').map((c) => (
                        <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                            {c.label}
                        </button>
                    ))}
                </div>
            </section>

            <section className="rk-portraits">
                <h2 className="rk-ghosttitle">من المتجر</h2>
                <div className="rk-frames">
                    {FRAMES.map((f) => (
                        <figure key={f.alt} className="rk-frame" style={{ '--r': f.r } as React.CSSProperties}>
                            <span className="rk-nail" aria-hidden="true" />
                            <img src={f.photo} alt={f.alt} loading="lazy" decoding="async" />
                        </figure>
                    ))}
                </div>
            </section>

            <section className="rk-sealband">
                <BrandSeal size={132} />
                <p className="rk-sealline">منتجات مختارة، أسعار مكتوبة، وشحن واضح من أول صفحة.</p>
                <span className="rk-sealword" aria-hidden="true">
                    YOKA STORE
                </span>
            </section>

            <ul className="rk-trust">
                {TRUST.map(([t, n]) => (
                    <li key={t}>
                        <b>{t}</b>
                        <i>{n}</i>
                    </li>
                ))}
            </ul>

            <div className="rk-close">
                <Closing>دي واجهة تجريبية بس: المنتجات والأسعار مؤقتة، ومفيش دفع ولا أوردر حقيقي.</Closing>
            </div>
        </>
    );
}

/* ---------- product ---------- */

export function ProductPage({ id }: { id: string }) {
    const cart = useCart();
    const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
    const variants = p.variants && p.variants.length ? p.variants : [p.size];
    const [variant, setVariant] = useState(variants[0]);
    const [qty, setQty] = useState(1);
    const similar = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);

    return (
        <>
            <div className="rk-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>
            <Head />
            <nav className="rk-crumb" aria-label="المسار">
                <Link to="/">الرئيسية</Link>
                <span>/</span>
                <Link to="/">{CAT_LABEL[p.cat]}</Link>
                <span>/</span>
                <b>{p.name}</b>
            </nav>

            <section className="rk-product">
                <div className="rk-phead">
                    <h1 className="rk-pname">{p.name}</h1>
                    <p className="rk-pspec">
                        {CAT_LABEL[p.cat]} · {p.size}
                        {p.was ? ' · خصم ' + Math.round((1 - p.price / p.was) * 100) + '%' : ''}
                    </p>
                </div>

                <div className="rk-pstage">
                    <div className="rk-pdisc" aria-hidden="true" />
                    <img src={p.render} alt={p.alt} fetchPriority="high" decoding="async" />
                    <span className="rk-vig rk-vig-dark" aria-hidden="true" />
                </div>

                <div className="rk-pinfo">
                    <div className="rk-pdots" role="group" aria-label={p.variantLabel || 'الحجم'}>
                        {variants.map((v) => (
                            <button key={v} type="button" aria-pressed={variant === v} onClick={() => setVariant(v)}>
                                {v}
                            </button>
                        ))}
                    </div>

                    <div className="rk-pprice">
                        <b>{money(p.price)}</b> <i>ج.م</i>
                        {p.was && <s>{money(p.was)} ج.م</s>}
                    </div>

                    <div className="rk-pqty">
                        <button type="button" aria-label="قلل الكمية" onClick={() => setQty((n) => Math.max(1, n - 1))}>
                            <Ico name="minus" />
                        </button>
                        <span>{qty}</span>
                        <button type="button" aria-label="زيد الكمية" onClick={() => setQty((n) => n + 1)}>
                            <Ico name="plus" />
                        </button>
                    </div>

                    <button
                        type="button"
                        className="rk-bar"
                        onClick={() => {
                            cart.add(p.id, variant, qty);
                            go('/cart');
                        }}
                    >
                        <span>ضيف للسلة</span>
                        <Ico name="bag" />
                    </button>

                    <p className="rk-plede">{p.short}</p>

                    <ul className="rk-facts">
                        {p.facts.map((f) => (
                            <li key={f.label}>
                                <span>{f.label}</span>
                                <b>{f.value}</b>
                            </li>
                        ))}
                    </ul>
                    <p className="rk-plong">{p.long}</p>
                </div>
            </section>

            <section className="rk-cloud rk-cloud-tight">
                <h2 className="rk-ghosttitle">زي كده</h2>
                <div className="rk-cloudgrid">
                    {similar.map((x, i) => (
                        <Link
                            key={x.id}
                            to={'/product/' + x.id}
                            className="rk-thumb"
                            style={{ '--d': i * 45 + 'ms' } as React.CSSProperties}
                        >
                            <img src={x.photo} alt={x.alt} loading="lazy" decoding="async" />
                            <span className="rk-thumbcap">
                                {money(x.price)} <i>ج.م</i>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <div className="rk-close">
                <Closing>دي واجهة تجريبية بس: المنتجات والأسعار مؤقتة، ومفيش دفع ولا أوردر حقيقي.</Closing>
            </div>
        </>
    );
}

/* ---------- cart, as a panel over the page ---------- */

export function CartPanel() {
    const cart = useCart();
    const [placed, setPlaced] = useState(false);

    const rows = cart.lines
        .map((line) => {
            const product = PRODUCTS.find((p) => p.id === line.id);
            return product ? { line, product } : null;
        })
        .filter((row): row is { line: { id: string; variant: string; qty: number }; product: Product } => row !== null);

    const subtotal = rows.reduce((sum, r) => sum + r.product.price * r.line.qty, 0);
    const shipping = rows.length === 0 || subtotal >= FREE_OVER ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const pieces = rows.reduce((n, r) => n + r.line.qty, 0);
    const toFree = Math.max(0, FREE_OVER - subtotal);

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
                                        <span className="rk-caps">{CAT_LABEL[product.cat]}</span>
                                        <b>{product.name}</b>
                                        <i>{line.variant}</i>
                                        <span className="rk-plprice">{money(product.price * line.qty)} ج.م</span>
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

                        {toFree > 0 && <p className="rk-pfree">باقي {money(toFree)} ج.م عشان الشحن يبقى مجاني.</p>}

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
                                <b>دي نسخة تجريبية</b>
                                <p className="rk-plede">مفيش دفع حقيقي ومفيش أوردر اتسجل.</p>
                                <Link to="/" className="rk-pill rk-pill-dark">
                                    ارجع للمتجر
                                </Link>
                            </div>
                        ) : (
                            <button type="button" className="rk-bar" onClick={() => setPlaced(true)}>
                                <span>إتمام الطلب</span>
                            </button>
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

/* ---------- routing ---------- */

export function View() {
    const path = usePath();
    useReveal(path);

    useEffect(() => {
        if (path !== '/cart') window.scrollTo(0, 0);
    }, [path]);

    let page: React.ReactNode = <Home />;
    if (path === '/cart') page = (
        <>
            <Home />
            <CartPanel />
        </>
    );
    else {
        const m = /^\/product\/([^/?#]+)/.exec(path);
        if (m) page = <ProductPage id={m[1]} />;
    }

    return (
        <div className="rk-route" key={path}>
            {page}
        </div>
    );
}
