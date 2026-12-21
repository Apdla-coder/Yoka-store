import React, { useEffect, useMemo, useState } from 'react';
import { Link } from './kit';
import { useCart } from './cart';
import { SHIPPING, money } from './data';
import { useCatalogue } from './data/useCatalogue';
import { placeOrder } from './data/orders';
import { useContent, payReady } from './data/content';
import { PAY_LABEL, cleanRef, type PayMethod } from './data/pay';

/* الطلب بيتسجل في Supabase: الأوردر وبنوده، وطريقة الدفع وحالتها في أول سطر
   من الملاحظات. مفيش بوابة دفع: التحويل يدوي، والمتجر بيأكده من اللوحة. */

export type OrderDraft = {
    customer: { name: string; phone: string; governorate: string; address: string; notes: string };
    payment_method: PayMethod;
    payment_ref: string;
    items: { product_id: string; variant: string; qty: number; unit_price: number }[];
    subtotal: number;
    shipping: number;
    total: number;
    placed_at: string;
};

const GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الدقهلية','الشرقية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','بني سويف','الفيوم','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];

const orderNo = () => 'YK-' + String(Math.floor(100000 + Math.random() * 899999));

/* أيقونة صغيرة لكل طريقة دفع: كاش، تحويل، محفظة. خطوط بس، من غير صور. */
function PayIcon({ m }: { m: PayMethod }) {
    const common = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
    if (m === 'cod') {
        return (
            <svg {...common}>
                <rect x="2.5" y="6" width="19" height="12" rx="2.6" />
                <circle cx="12" cy="12" r="2.8" />
            </svg>
        );
    }
    if (m === 'instapay') {
        return (
            <svg {...common}>
                <path d="M4 9.5h13.5l-3.2-3.2" />
                <path d="M20 14.5H6.5l3.2 3.2" />
            </svg>
        );
    }
    return (
        <svg {...common}>
            <rect x="3" y="6.2" width="18" height="11.6" rx="2.6" />
            <path d="M15.6 12h3.6" />
            <circle cx="15.2" cy="12" r=".9" fill="currentColor" stroke="none" />
        </svg>
    );
}

type Errors = Partial<Record<'name' | 'phone' | 'governorate' | 'address' | 'ref', string>>;

function validate(f: OrderDraft['customer'], method: PayMethod, ref: string): Errors {
    const e: Errors = {};
    if (f.name.trim().length < 3) e.name = 'اكتب اسمك الكامل';
    if (!/^01[0-9]{9}$/.test(f.phone.replace(/\s|-/g, ''))) e.phone = 'رقم موبايل مصري، ١١ رقم ويبدأ بـ 01';
    if (!f.governorate) e.governorate = 'اختار المحافظة';
    if (f.address.trim().length < 10) e.address = 'اكتب العنوان بالتفصيل: الشارع، رقم العمارة، الدور';
    if (method !== 'cod' && cleanRef(ref).length < 4) e.ref = 'اكتب رقم العملية اللي ظهر لك بعد التحويل';
    return e;
}

export function CheckoutPage() {
    const cart = useCart();
    const { byId } = useCatalogue();
    const content = useContent();
    const ready = payReady(content.pay);
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [touched, setTouched] = useState(false);
    const [form, setForm] = useState<OrderDraft['customer']>({ name: '', phone: '', governorate: '', address: '', notes: '' });
    const [pay, setPay] = useState<PayMethod>(ready.cod ? 'cod' : ready.instapay ? 'instapay' : ready.wallet ? 'wallet' : 'cod');
    const [ref, setRef] = useState('');
    const [copied, setCopied] = useState(false);
    const [order, setOrder] = useState<{ no: string; draft: OrderDraft } | null>(null);

    const methods = (['cod', 'instapay', 'wallet'] as PayMethod[]).filter((m) => ready[m]);
    /* لو الطريقة المختارة اتقفلت من اللوحة وهي الصفحة مفتوحة */
    useEffect(() => {
        if (methods.length && !methods.includes(pay)) setPay(methods[0]);
    }, [methods, pay]);

    const target = pay === 'instapay' ? content.pay.instapay.handle.trim() : pay === 'wallet' ? content.pay.wallet.number.trim() : '';
    const holder = pay === 'instapay' ? content.pay.instapay.holder.trim() : pay === 'wallet' ? content.pay.wallet.holder.trim() : '';
    /* لينك إنستا باي: بيتفتح من الزرار بس، ومش بيتكتب للعميل في الصفحة */
    const rawLink = pay === 'instapay' ? content.pay.instapay.link.trim() : '';
    const payLink = /^https?:\/\//i.test(rawLink) ? rawLink : '';

    const rows = useMemo(
        () =>
            cart.lines
                .map((line) => {
                    const product = byId(line.id);
                    return product ? { line, product } : null;
                })
                .filter((r): r is { line: { id: string; variant: string; qty: number }; product: NonNullable<ReturnType<typeof byId>> } => r !== null),
        [cart.lines, byId],
    );

    const subtotal = rows.reduce((s, r) => s + r.product.price * r.line.qty, 0);
    const shipping = rows.length === 0 ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const errors = validate(form, pay, ref);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [step]);

    const place = () => {
        const draft: OrderDraft = {
            customer: form,
            payment_method: pay,
            payment_ref: pay === 'cod' ? '' : cleanRef(ref),
            items: rows.map((r) => ({ product_id: r.line.id, variant: r.line.variant, qty: r.line.qty, unit_price: r.product.price })),
            subtotal,
            shipping,
            total,
            placed_at: new Date().toISOString(),
        };
        const no = orderNo();
        try {
            window.localStorage.setItem('yoka:lastOrder', JSON.stringify({ no, draft }));
        } catch {}
        setOrder({ no, draft });
        setStep(3);
        // السطر بيتكتب في الخلفية؛ الشاشة ما بتستناش الرد
        const names: Record<string, string> = {};
        rows.forEach((r) => {
            names[r.line.id] = r.product.name;
        });
        void placeOrder(draft, names);
        cart.clear();
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(target);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch {
            setCopied(false);
        }
    };

    const transfer = pay !== 'cod';
    const payLine = transfer
        ? `${PAY_LABEL[pay]} · رقم العملية ${cleanRef(ref)}`
        : PAY_LABEL.cod;

    return (
        <main className="rk-co" dir="rtl">
            <div className="rk-cotop">
                <Link to="/cart" className="rk-coback">
                    → السلة
                </Link>
                <h1>إتمام الطلب</h1>
                <ol className="rk-costeps" aria-label="خطوات الطلب">
                    <li className={step >= 1 ? 'on' : ''}>١ البيانات</li>
                    <li className={step >= 2 ? 'on' : ''}>٢ المراجعة</li>
                    <li className={step >= 3 ? 'on' : ''}>٣ التأكيد</li>
                </ol>
            </div>

            {step === 3 && order ? (
                <section className="rk-cocard rk-codone">
                    <div className="rk-coh">اتسجل الأوردر</div>
                    <p className="rk-coorder">{order.no}</p>
                    <p className="rk-plede">
                        {order.draft.payment_method === 'cod'
                            ? 'هنتواصل معاك قبل التسليم لتأكيد التوصيل، وتدفع كاش لما يوصلك.'
                            : `مستنيين تأكيد التحويل. اتأكد إنك حوّلت المبلغ وبعت رقم العملية ${order.draft.payment_ref}، وهنراجع التحويل ونتواصل معاك قبل التسليم.`}
                    </p>
                    <div className="rk-conote">
                        <b>دي نسخة تجريبية</b>
                        <p>
                            {order.draft.payment_method === 'cod'
                                ? 'مفيش دفع حقيقي. الأوردر ده اتسجل كطلب تجريبي عشان نجرّب الشكل، ومش هيتنفذ ولا هيتبعت منه حاجة.'
                                : 'المنتجات والأسعار هنا مؤقتة. الأوردر بيتسجل للمتجر فعلًا عشان نجرّب طريقة التحويل، ومش هيتشحن منه حاجة.'}
                        </p>
                    </div>
                    <Link to="/shop" className="rk-pill rk-pill-dark">
                        كمّل تسوّق
                    </Link>
                </section>
            ) : step === 2 ? (
                <>
                    <section className="rk-cocard">
                        <h2>راجع طلبك</h2>
                        <ul className="rk-colines">
                            {rows.map(({ line, product }) => (
                                <li key={line.id + line.variant}>
                                    <img src={product.photo} alt={product.alt} loading="lazy" decoding="async" />
                                    <div>
                                        <b>{product.name}</b>
                                        <i>{line.variant} · {line.qty} قطعة</i>
                                    </div>
                                    <span>{money(product.price * line.qty)} ج.م</span>
                                </li>
                            ))}
                        </ul>
                        <div className="rk-psum">
                            <div><span>الإجمالي الفرعي</span><b>{money(subtotal)} ج.م</b></div>
                            <div><span>الشحن</span><b>{shipping === 0 ? 'مجاني' : money(shipping) + ' ج.م'}</b></div>
                            <div className="rk-ptotal"><span>الإجمالي</span><b>{money(total)} ج.م</b></div>
                        </div>
                        <div className="rk-coaddr">
                            <div className="rk-coh">التوصيل لـ</div>
                            <b>{form.name}</b>
                            <p>{form.phone} · {form.governorate}</p>
                            <p>{form.address}</p>
                            {form.notes && <p className="rk-plede">ملاحظات: {form.notes}</p>}
                            <div className="rk-coh">طريقة الدفع</div>
                            <p>{payLine}</p>
                            {transfer && <p className="rk-plede">حوّلت على {target}</p>}
                        </div>
                        <div className="rk-corow">
                            <button type="button" className="rk-pill" onClick={() => setStep(1)}>
                                عدّل البيانات
                            </button>
                            <button type="button" className="rk-bar rk-bar-inline" onClick={place}>
                                <span>تأكيد الطلب</span>
                            </button>
                        </div>
                    </section>
                </>
            ) : rows.length === 0 ? (
                <section className="rk-cocard rk-codone">
                    <p className="rk-pemptytitle">السلة فاضية</p>
                    <p className="rk-plede">ضيف حاجة الأول وبعدها كمّل الطلب.</p>
                    <Link to="/shop" className="rk-pill rk-pill-dark">اتفرج على المنتجات</Link>
                </section>
            ) : (
                <section className="rk-cocard">
                    <h2>بيانات التوصيل</h2>
                    <label className={'rk-cofield' + (touched && errors.name ? ' bad' : '')}>
                        <span>الاسم</span>
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسمك الكامل" autoComplete="name" />
                        {touched && errors.name && <i>{errors.name}</i>}
                    </label>
                    <label className={'rk-cofield' + (touched && errors.phone ? ' bad' : '')}>
                        <span>الموبايل</span>
                        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
                        {touched && errors.phone && <i>{errors.phone}</i>}
                    </label>
                    <label className={'rk-cofield' + (touched && errors.governorate ? ' bad' : '')}>
                        <span>المحافظة</span>
                        <select value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })}>
                            <option value="">اختار المحافظة</option>
                            {GOVS.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                        {touched && errors.governorate && <i>{errors.governorate}</i>}
                    </label>
                    <label className={'rk-cofield' + (touched && errors.address ? ' bad' : '')}>
                        <span>العنوان</span>
                        <textarea rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="الشارع، رقم العمارة، الدور، علامة مميزة" />
                        {touched && errors.address && <i>{errors.address}</i>}
                    </label>
                    <label className="rk-cofield">
                        <span>ملاحظات (اختياري)</span>
                        <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="وقت التسليم، رقم بديل…" />
                    </label>

                    <h2>طريقة الدفع</h2>
                    {methods.length === 0 ? (
                        <p className="rk-copayoff">الدفع مش متاح دلوقتي. كلّمنا ونكمّل معاك الأوردر.</p>
                    ) : (
                        <div className="rk-copay">
                            {methods.map((m) => (
                                <button key={m} type="button" className={pay === m ? 'on' : ''} onClick={() => setPay(m)} aria-pressed={pay === m}>
                                    <span className="rk-payico">
                                        <PayIcon m={m} />
                                    </span>
                                    <span className="rk-paytxt">
                                        <b>{PAY_LABEL[m]}</b>
                                        {pay === m && (
                                            <i>
                                                {m === 'cod'
                                                    ? 'تدفع كاش لما الأوردر يوصلك'
                                                    : m === 'instapay'
                                                      ? 'حوّل على إنستا باي واكتب رقم العملية'
                                                      : 'حوّل على المحفظة واكتب رقم العملية'}
                                            </i>
                                        )}
                                    </span>
                                    <span className="rk-paytick" aria-hidden="true">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M4 12.5l5 5L20 6.5" />
                                        </svg>
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {transfer && (
                        <div className="rk-copaybox">
                            <div className="rk-payaddr">
                                <span>{pay === 'instapay' ? 'عنوان إنستا باي' : 'رقم المحفظة'}</span>
                                <div className="rk-payline">
                                    <b dir="ltr">{target}</b>
                                    <button type="button" className="rk-copybtn" onClick={copy}>
                                        {copied ? 'اتنسخ' : 'انسخ'}
                                    </button>
                                </div>
                            </div>
                            {holder && <p className="rk-payholder">{holder}</p>}
                            <p className="rk-payhint">
                                حوّل {money(total)} ج.م على {pay === 'instapay' ? 'العنوان' : 'الرقم'} ده، وبعدها اكتب رقم العملية تحت.
                            </p>
                            {payLink && (
                                <a className="rk-paygo" href={payLink} target="_blank" rel="noopener noreferrer">
                                    افتح إنستا باي
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M7 17L17 7" />
                                        <path d="M9 7h8v8" />
                                    </svg>
                                </a>
                            )}
                            <label className={'rk-cofield' + (touched && errors.ref ? ' bad' : '')}>
                                <span>رقم العملية</span>
                                <input
                                    value={ref}
                                    onChange={(e) => setRef(cleanRef(e.target.value))}
                                    placeholder="مثال 0231784592"
                                    inputMode="numeric"
                                    dir="ltr"
                                    autoComplete="off"
                                />
                                {touched && errors.ref && <i>{errors.ref}</i>}
                            </label>
                            <p className="rk-paynote">الأوردر بيتسجل «بانتظار تأكيد التحويل» لحد ما نراجعه.</p>
                        </div>
                    )}

                    <div className="rk-cosum">
                        <span>{rows.length} منتج · {money(total)} ج.م</span>
                        <button type="button" className="rk-bar rk-bar-inline" disabled={methods.length === 0} onClick={() => { setTouched(true); if (Object.keys(errors).length === 0) setStep(2); }}>
                            <span>كمّل للمراجعة</span>
                        </button>
                    </div>
                    <p className="rk-conote rk-conote-sm">
                        <b>نسخة تجريبية</b> — المنتجات والأسعار هنا مؤقتة، والأوردر بيتسجل للمتجر عشان نجرّب الشكل.
                    </p>
                </section>
            )}
        </main>
    );
}
