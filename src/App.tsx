import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Closing, FileCard, Link, usePath } from './kit';
import { BrandSeal } from './Brand';
import { useReveal } from './useReveal';
import { CATS, CAT_LABEL, FREE_OVER, PRODUCTS, SHIPPING, money, type Product } from './data';

import mascot from './photos/mascot.jpg';
import heroArt from './photos/hero.jpg';
import flatlayArt from './photos/flatlay.jpg';
import serumPhoto from './photos/serum.jpg';
import blushPhoto from './photos/blush.jpg';
import perfumePhoto from './photos/perfume.jpg';

type Line = { id: string; variant: string; qty: number };

type Cart = {
    lines: Line[];
    count: number;
    add: (id: string, variant: string, qty?: number) => void;
    setQty: (id: string, variant: string, qty: number) => void;
    remove: (id: string, variant: string) => void;
};

const CartCtx = createContext<Cart | null>(null);

function useCart() {
    const cart = useContext(CartCtx);
    if (!cart) throw new Error('Cart is not ready');
    return cart;
}

const lineKey = (id: string, variant: string) => id + '__' + variant;

function ScrollTop() {
    useEffect(() => {
        const top = document.getElementById('yoka-top');
        if (top) top.scrollIntoView({ block: 'start' });
        window.scrollTo(0, 0);
    }, []);
    return null;
}

function discount(p: Product) {
    return p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
}

function Icon({ name }: { name: 'bag' | 'search' | 'truck' | 'cash' | 'return' | 'clock' | 'back' | 'plus' | 'minus' }) {
    const paths: Record<string, React.ReactNode> = {
        bag: (
            <>
                <path d="M6 8h12l-1 12H7L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
            </>
        ),
        truck: (
            <>
                <path d="M3 7h10v8H3z" />
                <path d="M13 10h4l3 3v2h-7z" />
                <circle cx="7" cy="17.5" r="1.6" />
                <circle cx="17" cy="17.5" r="1.6" />
            </>
        ),
        cash: (
            <>
                <rect x="3" y="6.5" width="18" height="11" rx="2" />
                <circle cx="12" cy="12" r="2.5" />
            </>
        ),
        return: (
            <>
                <path d="M4 12a8 8 0 1 0 3-6.2" />
                <path d="M4 4v5h5" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="8" />
                <path d="M12 8v4.5l3 1.6" />
            </>
        ),
        back: <path d="M14 6l-6 6 6 6" />,
        plus: <path d="M12 6v12M6 12h12" />,
        minus: <path d="M6 12h12" />,
    };
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {paths[name]}
        </svg>
    );
}

function Header() {
    const { count } = useCart();
    return (
        <header className="yoka-head">
            <Link to="/" className="yoka-brand">
                <BrandSeal />
                <span>
                    YOKA
                    <em>STORE</em>
                </span>
            </Link>
            <Link
                to="/cart"
                className="yoka-cartbtn"
                aria-label={count > 0 ? 'السلة، فيها ' + count + ' قطعة' : 'السلة'}
            >
                <Icon name="bag" />
                <span>السلة</span>
                {count > 0 && <b>{count}</b>}
            </Link>
        </header>
    );
}

function Tile({ p }: { p: Product }) {
    const off = discount(p);
    return (
        <Link to={'/product/' + p.id} className="yoka-tile">
            <div className="yoka-fig">
                <img src={p.photo} alt={p.alt} loading="lazy" decoding="async" />
                {off > 0 ? (
                    <span className="yoka-off">خصم {off}%</span>
                ) : (
                    p.badge && <span className="yoka-off yoka-off-plain">{p.badge}</span>
                )}
            </div>
            <div className="yoka-brandline">{CAT_LABEL[p.cat]}</div>
            <div className="yoka-name">{p.name}</div>
            <div className="yoka-priceline">
                <span className="yoka-now">
                    {money(p.price)} <i>ج.م</i>
                </span>
                {p.was && <span className="yoka-was">{money(p.was)} ج.م</span>}
            </div>
        </Link>
    );
}

const SLIDES = [
    {
        art: heroArt,
        alt: 'شخصية برطمان كريم بنفسجي وسط منتجات تجميل',
        title: ['روتينك اليومي،', 'في مكان واحد'],
        lede: 'مكياج وسكين كير وعطور، بأسعار مكتوبة وأقسام مرتبة عشان توصل للي عايزه في كام ضغطة.',
        cta: 'اتفرج على المنتجات',
        cat: 'all' as const,
    },
    {
        art: flatlayArt,
        alt: 'منتجات مكياج وسكين كير على قماش كريمي',
        title: ['كل حاجة للبشرة،', 'بأسعار واضحة'],
        lede: 'سيروم ومرطب وبلسان في قسم واحد، وشحن مجاني على الأوردر اللي فوق 600 ج.م.',
        cta: 'اتفرج على سكين كير',
        cat: 'skincare' as const,
    },
];

const TRUST: { icon: 'truck' | 'cash' | 'return' | 'clock'; title: string; note: string }[] = [
    { icon: 'truck', title: 'توصيل لكل المحافظات', note: 'من 2 لـ 5 أيام عمل' },
    { icon: 'cash', title: 'الدفع عند الاستلام', note: 'أو بالكارت عند الدفع' },
    { icon: 'return', title: 'استبدال خلال 14 يوم', note: 'لو المنتج مقفول' },
    { icon: 'clock', title: 'شحن مجاني', note: 'على الأوردر فوق 600 ج.م' },
];

const CIRCLES: { cat: 'makeup' | 'skincare' | 'perfume'; label: string; photo: string }[] = [
    { cat: 'makeup', label: 'مكياج', photo: blushPhoto },
    { cat: 'skincare', label: 'سكين كير', photo: serumPhoto },
    { cat: 'perfume', label: 'عطور', photo: perfumePhoto },
];

function Home() {
    const [q, setQ] = useState('');
    const [cat, setCat] = useState<'all' | Product['cat']>('all');
    const [slide, setSlide] = useState(0);

    const shown = useMemo(() => {
        const needle = q.trim();
        return PRODUCTS.filter((p) => {
            const byCat = cat === 'all' || p.cat === cat;
            const byText = !needle || p.name.includes(needle) || CAT_LABEL[p.cat].includes(needle);
            return byCat && byText;
        });
    }, [q, cat]);

    const best = PRODUCTS.filter((p) => p.best);
    const s = SLIDES[slide];

    const goCat = (next: 'all' | Product['cat']) => {
        setCat(next);
        setQ('');
        const el = document.getElementById('yoka-all');
        if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    return (
        <>
            <ScrollTop />
            <div className="yoka-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>

            <Header />



            <section className="yoka-hero">
                <figure className="yoka-herofig" key={slide}>
                    <img src={s.art} alt={s.alt} fetchPriority="high" decoding="async" />
                </figure>
                <div className="yoka-herotext">
                    <span className="yoka-eyebrow">YOKA STORE · مجموعة مختارة</span>
                    <h1 className="yoka-display">
                        {s.title[0]}
                        <br />
                        <em>{s.title[1]}</em>
                    </h1>
                    <p className="yoka-lede">{s.lede}</p>
                    <button type="button" className="yoka-cta yoka-cta-lg" onClick={() => goCat(s.cat)}>
                        {s.cta}
                    </button>
                </div>
                <div className="yoka-dots" role="group" aria-label="البانرات">
                    <button
                        type="button"
                        className="yoka-dotnav"
                        aria-label="البانر السابق"
                        onClick={() => setSlide((n) => (n === 0 ? SLIDES.length - 1 : n - 1))}
                    >
                        <Icon name="back" />
                    </button>
                    {SLIDES.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            className="yoka-dot"
                            aria-label={'البانر ' + (i + 1)}
                            aria-pressed={i === slide}
                            onClick={() => setSlide(i)}
                        />
                    ))}
                    <button
                        type="button"
                        className="yoka-dotnav yoka-dotnext"
                        aria-label="البانر التالي"
                        onClick={() => setSlide((n) => (n + 1) % SLIDES.length)}
                    >
                        <Icon name="back" />
                    </button>
                </div>
            </section>

            <div className="yoka-search">
                <Icon name="search" />
                <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="دوّر على منتج أو قسم"
                    aria-label="بحث في المنتجات"
                />
            </div>

            <nav className="yoka-nav" aria-label="الأقسام">
                <button
                    type="button"
                    className="yoka-navitem"
                    aria-pressed={cat === 'all'}
                    onClick={() => setCat('all')}
                >
                    كل المنتجات
                </button>
                {CATS.filter((c) => c.id !== 'all').map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        className="yoka-navitem"
                        aria-pressed={cat === c.id}
                        onClick={() => setCat(c.id)}
                    >
                        {c.label}
                    </button>
                ))}
                <button type="button" className="yoka-navitem yoka-navdeal" onClick={() => setCat('all')}>
                    العروض
                </button>
            </nav>

            <ul className="yoka-trust" data-reveal="up">
                {TRUST.map((t) => (
                    <li key={t.title}>
                        <span className="yoka-trustico">
                            <Icon name={t.icon} />
                        </span>
                        <span>
                            <b>{t.title}</b>
                            <i>{t.note}</i>
                        </span>
                    </li>
                ))}
            </ul>

            <section className="yoka-band" data-reveal="up">
                <img src={flatlayArt} alt="منتجات مكياج وسكين كير على قماش كريمي" loading="lazy" decoding="async" />
                <div className="yoka-bandtext">
                    <span className="yoka-eyebrow yoka-eyebrow-light">الروتين اليومي</span>
                    <p className="yoka-bandline">بشرة مرتاحة تبدأ من حاجتين: حاجة بتنضّف، وحاجة بترطّب.</p>
                    <button type="button" className="yoka-cta yoka-cta-ghost yoka-cta-light" onClick={() => goCat('skincare')}>
                        شوف سكين كير
                    </button>
                </div>
            </section>

            <section className="yoka-sec" data-reveal="up">
                <div className="yoka-sechead">
                    <h2 className="yoka-h2">تسوّق حسب القسم</h2>
                </div>
                <div className="yoka-circles">
                    {CIRCLES.map((c) => (
                        <button key={c.cat} type="button" className="yoka-circle" onClick={() => goCat(c.cat)}>
                            <img src={c.photo} alt="" loading="lazy" decoding="async" />
                            <span>{c.label}</span>
                        </button>
                    ))}
                </div>
            </section>

            {q.trim() === '' && cat === 'all' && (
                <section className="yoka-sec" data-reveal="up">
                    <div className="yoka-sechead">
                        <h2 className="yoka-h2">الأكثر مبيعاً</h2>
                        <span className="yoka-sub">{best.length} منتجات</span>
                    </div>
                    <div className="yoka-strip">
                        {best.map((p) => (
                            <Tile key={p.id} p={p} />
                        ))}
                    </div>
                </section>
            )}

            <section className="yoka-sec" id="yoka-all" data-reveal="up">
                <div className="yoka-sechead">
                    <h2 className="yoka-h2">{q.trim() || cat !== 'all' ? 'نتايج البحث' : 'كل المنتجات'}</h2>
                    <span className="yoka-sub">
                        {shown.length} من {PRODUCTS.length}
                    </span>
                </div>
                {shown.length === 0 ? (
                    <div className="yoka-empty">
                        <img src={mascot} alt="" loading="lazy" decoding="async" />
                        <p className="yoka-emptytitle">مفيش حاجة بالاسم ده</p>
                        <p className="yoka-lede">جرّب كلمة تانية، أو شيل الفلتر وشوف كل المنتجات.</p>
                        <button
                            type="button"
                            className="yoka-cta yoka-cta-ghost"
                            onClick={() => {
                                setQ('');
                                setCat('all');
                            }}
                        >
                            شيل الفلتر
                        </button>
                    </div>
                ) : (
                    <div className="yoka-grid">
                        {shown.map((p) => (
                            <Tile key={p.id} p={p} />
                        ))}
                    </div>
                )}
            </section>

            <section className="yoka-brandband" data-reveal="up">
                <BrandSeal size={104} />
                <p className="yoka-brandband-line">منتجات مختارة، أسعار مكتوبة، وشحن واضح من أول صفحة.</p>
                <span className="yoka-brandband-word">YOKA STORE</span>
            </section>

            <div className="yoka-closewrap">
                <Closing>دي واجهة تجريبية بس: المنتجات والأسعار مؤقتة، ومفيش دفع ولا أوردر حقيقي.</Closing>
            </div>
        </>
    );
}

function ProductPage({ id }: { id: string }) {
    const product = PRODUCTS.find((p) => p.id === id);
    const cart = useCart();
    const [variant, setVariant] = useState(product?.variants?.[0] ?? '');
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);

    if (!product) {
        return (
            <div className="yoka-empty">
                <p className="yoka-emptytitle">المنتج مش موجود</p>
                <Link to="/" className="yoka-cta yoka-cta-ghost">
                    ارجع للمتجر
                </Link>
            </div>
        );
    }

    const off = discount(product);
    const similar = PRODUCTS.filter((p) => p.cat === product.cat && p.id !== product.id).slice(0, 2);
    const choice = variant || product.size;

    return (
        <>
            <ScrollTop />
            <div className="yoka-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>
            <Header />
            <div className="yoka-crumb">
                <Link to="/">الرئيسية</Link>
                <span>/</span>
                <Link to="/">{CAT_LABEL[product.cat]}</Link>
                <span>/</span>
                <b>{product.name}</b>
            </div>

            <div className="yoka-product">
                <figure className="yoka-pfig">
                    <div className="yoka-pstage">
                        <img src={product.photo} alt={product.alt} fetchPriority="high" decoding="async" />
                    </div>
                    {off > 0 && <span className="yoka-off yoka-off-big">خصم {off}%</span>}
                </figure>

                <div className="yoka-pinfo" data-reveal="up">
                    <span className="yoka-eyebrow">{CAT_LABEL[product.cat]}</span>
                    <h1 className="yoka-ptitle yoka-display">{product.name}</h1>
                    <div className="yoka-priceline yoka-priceline-big">
                        <span className="yoka-now">
                            {money(product.price)} <i>ج.م</i>
                        </span>
                        {product.was && <span className="yoka-was">{money(product.was)} ج.م</span>}
                    </div>
                    <p className="yoka-stock">
                        <span className="yoka-dotok" /> متوفر · {product.size}
                    </p>
                    <p className="yoka-lede">{product.short}</p>

                    {product.variants && (
                        <div className="yoka-vars">
                            <div className="yoka-varlabel">{product.variantLabel}</div>
                            <div className="yoka-varbtns" role="group" aria-label={product.variantLabel}>
                                {product.variants.map((v) => (
                                    <button
                                        key={v}
                                        type="button"
                                        className="yoka-var"
                                        aria-pressed={variant === v}
                                        onClick={() => {
                                            setVariant(v);
                                            setAdded(false);
                                        }}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="yoka-buyrow">
                        <div className="yoka-qty">
                            <button type="button" aria-label="قلل الكمية" onClick={() => setQty((n) => Math.max(1, n - 1))}>
                                <Icon name="minus" />
                            </button>
                            <span>{qty}</span>
                            <button type="button" aria-label="زيد الكمية" onClick={() => setQty((n) => n + 1)}>
                                <Icon name="plus" />
                            </button>
                        </div>
                        <button
                            type="button"
                            className="yoka-cta yoka-cta-grow"
                            onClick={() => {
                                cart.add(product.id, choice, qty);
                                setAdded(true);
                            }}
                        >
                            ضيف للسلة
                        </button>
                    </div>
                    <Link
                        to="/cart"
                        className="yoka-cta yoka-cta-ghost yoka-buynow"
                        onClick={() => {
                            if (!added) cart.add(product.id, choice, qty);
                        }}
                    >
                        اشتري الآن
                    </Link>
                    {added && (
                        <div className="yoka-added">
                            <span>اتضاف للسلة</span>
                            <Link to="/cart">روح للسلة</Link>
                        </div>
                    )}

                    <ul className="yoka-facts">
                        {product.facts.map((f) => (
                            <li key={f.label}>
                                <b>{f.label}</b>
                                <span>{f.value}</span>
                            </li>
                        ))}
                    </ul>

                    <ul className="yoka-panels">
                        <li>
                            <Icon name="truck" />
                            <span>
                                <b>الشحن</b>
                                <i>من 2 لـ 5 أيام عمل، ومجاني على الأوردر اللي فوق {money(FREE_OVER)} ج.م.</i>
                            </span>
                        </li>
                        <li>
                            <Icon name="cash" />
                            <span>
                                <b>الدفع</b>
                                <i>عند الاستلام أو بالكارت. الدفع الحقيقي مش متفعّل في النسخة دي.</i>
                            </span>
                        </li>
                        <li>
                            <Icon name="return" />
                            <span>
                                <b>الاستبدال</b>
                                <i>خلال 14 يوم لو المنتج لسه مقفول.</i>
                            </span>
                        </li>
                    </ul>
                </div>
            </div>

            <section className="yoka-sec" data-reveal="up">
                <h2 className="yoka-h2">عن المنتج</h2>
                <p className="yoka-lede">{product.long}</p>
            </section>

            {similar.length > 0 && (
                <section className="yoka-sec" data-reveal="up">
                    <div className="yoka-sechead">
                        <h2 className="yoka-h2">منتجات مشابهة</h2>
                        <Link to="/" className="yoka-sub">
                            كل المنتجات
                        </Link>
                    </div>
                    <div className="yoka-grid">
                        {similar.map((p) => (
                            <Tile key={p.id} p={p} />
                        ))}
                    </div>
                </section>
            )}

            <div className="yoka-closewrap">
                <Closing>دي واجهة تجريبية بس: المنتجات والأسعار مؤقتة، ومفيش دفع ولا أوردر حقيقي.</Closing>
            </div>
        </>
    );
}

function CartPage() {
    const cart = useCart();
    const [placed, setPlaced] = useState(false);

    const rows = cart.lines
        .map((line) => {
            const product = PRODUCTS.find((p) => p.id === line.id);
            return product ? { line, product } : null;
        })
        .filter((row): row is { line: Line; product: Product } => row !== null);

    const subtotal = rows.reduce((sum, r) => sum + r.product.price * r.line.qty, 0);
    const shipping = rows.length === 0 || subtotal >= FREE_OVER ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const pieces = rows.reduce((sum, r) => sum + r.line.qty, 0);
    const toFree = Math.max(0, FREE_OVER - subtotal);

    return (
        <>
            <ScrollTop />
            <div className="yoka-note">نسخة تجريبية · المنتجات والأسعار والتفاصيل هنا مؤقتة</div>
            <Header />
            <div className="yoka-crumb">
                <Link to="/">الرئيسية</Link>
                <span>/</span>
                <b>السلة</b>
            </div>
            <div className="yoka-sechead yoka-carthead">
                <h1 className="yoka-h1">السلة</h1>
                {pieces > 0 && <span className="yoka-sub">{pieces} قطعة</span>}
            </div>

            {rows.length === 0 ? (
                <div className="yoka-empty">
                    <img src={mascot} alt="" loading="lazy" decoding="async" />
                    <p className="yoka-emptytitle">السلة فاضية لسه</p>
                    <p className="yoka-lede">اختار حاجة من المتجر، وهتلاقيها هنا.</p>
                    <Link to="/" className="yoka-cta">
                        اتفرج على المنتجات
                    </Link>
                </div>
            ) : (
                <div className="yoka-cartbody">
                    <ul className="yoka-lines">
                        {rows.map(({ line, product }) => (
                            <li key={lineKey(line.id, line.variant)} className="yoka-line">
                                <img src={product.photo} alt={product.alt} loading="lazy" decoding="async" />
                                <div>
                                    <div className="yoka-brandline">{CAT_LABEL[product.cat]}</div>
                                    <div className="yoka-lname">{product.name}</div>
                                    <div className="yoka-lvar">{line.variant}</div>
                                    <div className="yoka-lprice">
                                        {money(product.price * line.qty)} <span>ج.م</span>
                                    </div>
                                </div>
                                <div className="yoka-linefoot">
                                    <div className="yoka-qty">
                                        <button
                                            type="button"
                                            aria-label={'قلل ' + product.name}
                                            onClick={() => cart.setQty(line.id, line.variant, line.qty - 1)}
                                        >
                                            <Icon name="minus" />
                                        </button>
                                        <span>{line.qty}</span>
                                        <button
                                            type="button"
                                            aria-label={'زيد ' + product.name}
                                            onClick={() => cart.setQty(line.id, line.variant, line.qty + 1)}
                                        >
                                            <Icon name="plus" />
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        className="yoka-remove"
                                        onClick={() => {
                                            cart.remove(line.id, line.variant);
                                            setPlaced(false);
                                        }}
                                    >
                                        شيل من السلة
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {toFree > 0 && (
                        <p className="yoka-free">
                            باقي {money(toFree)} ج.م عشان الشحن يبقى مجاني.
                        </p>
                    )}

                    <div className="yoka-sum">
                        <div className="yoka-sumrow">
                            <span>الإجمالي الفرعي</span>
                            <b>{money(subtotal)} ج.م</b>
                        </div>
                        <div className="yoka-sumrow">
                            <span>الشحن</span>
                            <b>{shipping === 0 ? 'مجاني' : money(shipping) + ' ج.م'}</b>
                        </div>
                        <div className="yoka-sumrow total">
                            <span>الإجمالي</span>
                            <b>{money(total)} ج.م</b>
                        </div>
                    </div>

                    {placed ? (
                        <div className="yoka-done">
                            <img src={mascot} alt="" loading="lazy" decoding="async" />
                            <p className="yoka-emptytitle">دي نسخة تجريبية</p>
                            <p className="yoka-lede">
                                مفيش دفع حقيقي ومفيش أوردر اتسجل. لما المتجر يبقى شغال، الزرار ده هو اللي هيفتح الدفع.
                            </p>
                            <Link to="/" className="yoka-cta">
                                ارجع للمتجر
                            </Link>
                        </div>
                    ) : (
                        <button type="button" className="yoka-cta yoka-ctablock" onClick={() => setPlaced(true)}>
                            إتمام الطلب
                        </button>
                    )}
                    <Link to="/" className="yoka-keepshopping">
                        أكمل تسوّق
                    </Link>
                </div>
            )}

            <div className="yoka-closewrap">
                <Closing>دي واجهة تجريبية بس: المنتجات والأسعار مؤقتة، ومفيش دفع ولا أوردر حقيقي.</Closing>
            </div>
        </>
    );
}

function View() {
    const path = usePath();
    useReveal(path);

    let page = <Home />;
    if (path === '/cart') page = <CartPage />;
    else {
        const match = /^\/product\/([^/?#]+)/.exec(path);
        if (match) page = <ProductPage id={match[1]} />;
    }

    // keyed on the path so every navigation replays the page entrance
    return (
        <div className="yoka-route" key={path}>
            {page}
        </div>
    );
}

export function App() {
    const [lines, setLines] = useState<Line[]>([]);

    const cart: Cart = useMemo(() => {
        const add = (id: string, variant: string, qty = 1) =>
            setLines((prev) => {
                const found = prev.find((l) => l.id === id && l.variant === variant);
                if (found) return prev.map((l) => (l === found ? { ...l, qty: l.qty + qty } : l));
                return [...prev, { id, variant, qty }];
            });
        const setQty = (id: string, variant: string, qty: number) =>
            setLines((prev) =>
                qty <= 0
                    ? prev.filter((l) => !(l.id === id && l.variant === variant))
                    : prev.map((l) => (l.id === id && l.variant === variant ? { ...l, qty } : l)),
            );
        const remove = (id: string, variant: string) =>
            setLines((prev) => prev.filter((l) => !(l.id === id && l.variant === variant)));
        return { lines, count: lines.reduce((n, l) => n + l.qty, 0), add, setQty, remove };
    }, [lines]);

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="yoka-page" id="yoka-top" dir="rtl" lang="ar">
                <CartCtx.Provider value={cart}>
                    <View />
                </CartCtx.Provider>
            </div>
        </FileCard>
    );
}
