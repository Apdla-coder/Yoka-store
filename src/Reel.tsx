import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Closing, Link, go, usePath } from './kit';
import { BrandSeal } from './Brand';
import { Hero, HERO_SLIDES } from './Hero';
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

const CHROME = ['مكياج', 'سكين كير', 'عطور', 'العروض'];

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

/* one colour field per product, taken from its packaging */
const PAL: Record<string, { field: string; ink: string }> = {
    cream: { field: '#B8436A', ink: '#F2AFC4' },
    serum: { field: '#B8791F', ink: '#F3C776' },
    blush: { field: '#8B9A1E', ink: '#DCE89A' },
    lipstick: { field: '#B03E1C', ink: '#F4A98C' },
    perfume: { field: '#1E5CBE', ink: '#A9C8F5' },
    balm: { field: '#7C4A63', ink: '#E3B9CC' },
    brush: { field: '#6B4A2E', ink: '#E4C39C' },
};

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

function Essentials() {
    return (
        <section className="rk-ess">
            <div className="rk-ess-head" data-reveal="up">
                <h2 className="rk-ess-h">خمسة أساسيات. روتينك.</h2>
                <span className="rk-ess-note">اسحب</span>
            </div>
            <div className="rk-ess-row">
                {HERO_SLIDES.map((sl) => (
                    <Link
                        key={sl.id}
                        to={'/product/' + sl.id}
                        className="rk-ess-card"
                        style={{ background: sl.field }}
                        data-reveal="up"
                    >
                        <span className="rk-ess-img">
                            <img src={sl.render} alt={sl.alt} loading="lazy" decoding="async" />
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

export function Home() {
    const [cat, setCat] = useState<'all' | Product['cat']>('all');
    const cloud = useMemo(() => PRODUCTS.filter((p) => cat === 'all' || p.cat === cat), [cat]);
    const hero = PRODUCTS.find((p) => p.best) || PRODUCTS[0];

    useEffect(() => {
        const head = document.querySelector('.rk-head');
        const hero = document.querySelector('.rk-h2');
        if (!head || !hero) return;
        let raf = 0;
        const upd = () => {
            raf = 0;
            const over = window.scrollY < hero.getBoundingClientRect().height * 0.55;
            head.classList.toggle('is-over', over);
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

    const goAll = () => {
        const el = document.getElementById('rk-all');
        if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    return (
        <>
            <div className="rk-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>
            <Head />

            <Hero />

            <Essentials />

            <Editorial />

            <section className="rk-cloud" id="rk-all">
                <div className="rk-cloudhead">
                    <h2 className="rk-ghosttitle">المتجر</h2>
                    <span className="rk-caps">{cloud.length} منتجات</span>
                </div>
                <div className="rk-cloudgrid">
                    {cloud.map((p, i) => {
                        const pal = PAL[p.id] || PAL.cream;
                        return (
                            <Link
                                key={p.id}
                                to={'/product/' + p.id}
                                className="rk-gcard"
                                style={
                                    {
                                        background: pal.field,
                                        '--ink': pal.ink,
                                        '--d': i * 45 + 'ms',
                                    } as React.CSSProperties
                                }
                            >
                                <span className="rk-gcard-img">
                                    <img src={p.render || p.photo} alt={p.alt} loading="eager" decoding="async" />
                                </span>
                                <span className="rk-gcard-foot">
                                    <span className="rk-gcard-name">{p.name}</span>
                                    <span className="rk-gcard-price">
                                        {money(p.price)} <i>ج.م</i>
                                    </span>
                                </span>
                            </Link>
                        );
                    })}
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

            <section
                className="rk-product"
                style={
                    {
                        '--field': (PAL[p.id] || PAL.cream).field,
                        '--ink': (PAL[p.id] || PAL.cream).ink,
                    } as React.CSSProperties
                }
            >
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
                        {p.was && (
                            <s>
                                {money(p.was)} <i>ج.م</i>
                            </s>
                        )}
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
