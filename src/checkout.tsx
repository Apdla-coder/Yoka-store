import React, { useEffect, useMemo, useState } from 'react';
import { Link } from './kit';
import { useCart } from './cart';
import { FREE_OVER, SHIPPING, money } from './data';
import { useCatalogue } from './data/useCatalogue';
import { placeOrder } from './data/orders';

/* Checkout is a demo: no payment, no order leaves the browser. The shape below
   is the one an order will be posted to Supabase with later, so nothing has to
   be re-modelled when the backend arrives. */

export type OrderDraft = {
    customer: { name: string; phone: string; governorate: string; address: string; notes: string };
    payment_method: 'cod' | 'card_on_delivery';
    items: { product_id: string; variant: string; qty: number; unit_price: number }[];
    subtotal: number;
    shipping: number;
    total: number;
    placed_at: string;
};

const GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الدقهلية','الشرقية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','بني سويف','الفيوم','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];

const dayName = (d: Date) => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
const orderNo = () => 'YK-' + String(Math.floor(100000 + Math.random() * 899999));

type Errors = Partial<Record<'name' | 'phone' | 'governorate' | 'address', string>>;

function validate(f: OrderDraft['customer']): Errors {
    const e: Errors = {};
    if (f.name.trim().length < 3) e.name = 'اكتب اسمك الكامل';
    if (!/^01[0-9]{9}$/.test(f.phone.replace(/\s|-/g, ''))) e.phone = 'رقم موبايل مصري، ١١ رقم ويبدأ بـ 01';
    if (!f.governorate) e.governorate = 'اختار المحافظة';
    if (f.address.trim().length < 10) e.address = 'اكتب العنوان بالتفصيل: الشارع، رقم العمارة، الدور';
    return e;
}

export function CheckoutPage() {
    const cart = useCart();
    const { byId } = useCatalogue();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [touched, setTouched] = useState(false);
    const [form, setForm] = useState<OrderDraft['customer']>({ name: '', phone: '', governorate: '', address: '', notes: '' });
    const [pay, setPay] = useState<OrderDraft['payment_method']>('cod');
    const [order, setOrder] = useState<{ no: string; draft: OrderDraft } | null>(null);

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
    const shipping = rows.length === 0 || subtotal >= FREE_OVER ? 0 : SHIPPING;
    const total = subtotal + shipping;
    const errors = validate(form);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [step]);

    const place = () => {
        const draft: OrderDraft = {
            customer: form,
            payment_method: pay,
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
        // the row is written in the background; the screen never waits on it
        const names: Record<string, string> = {};
        rows.forEach((r) => {
            names[r.line.id] = r.product.name;
        });
        void placeOrder(draft, names);
        cart.clear();
    };

    const now = new Date();
    const from = new Date(now.getTime() + 2 * 864e5);
    const to = new Date(now.getTime() + 4 * 864e5);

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
                        التوصيل المتوقع من {dayName(from)} لـ {dayName(to)}.
                        <br />
                        هنتواصل معاك على {order.draft.customer.phone} قبل التسليم.
                    </p>
                    <div className="rk-conote">
                        <b>دي نسخة تجريبية</b>
                        <p>مفيش دفع حقيقي. الأوردر ده اتسجل كطلب تجريبي عشان نجرّب الشكل، ومش هيتنفذ ولا هيتبعت منه حاجة.</p>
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
                            <p>{pay === 'cod' ? 'الدفع عند الاستلام' : 'كارت عند الاستلام (تجريبي)'}</p>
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
                    <div className="rk-copay">
                        <button type="button" className={pay === 'cod' ? 'on' : ''} onClick={() => setPay('cod')}>
                            <b>الدفع عند الاستلام</b>
                            <i>تدفع كاش لما الأوردر يوصلك</i>
                        </button>
                        <button type="button" className={pay === 'card_on_delivery' ? 'on' : ''} onClick={() => setPay('card_on_delivery')}>
                            <b>كارت عند الاستلام</b>
                            <i>المنادي معاه ماكينة، تجريبي</i>
                        </button>
                    </div>

                    <div className="rk-cosum">
                        <span>{rows.length} منتج · {money(total)} ج.م</span>
                        <button type="button" className="rk-bar rk-bar-inline" onClick={() => { setTouched(true); if (Object.keys(errors).length === 0) setStep(2); }}>
                            <span>كمّل للمراجعة</span>
                        </button>
                    </div>
                    <p className="rk-conote rk-conote-sm">
                        <b>نسخة تجريبية</b> — مفيش دفع حقيقي، والأوردر بيتسجل كتجربة بس.
                    </p>
                </section>
            )}
        </main>
    );
}
