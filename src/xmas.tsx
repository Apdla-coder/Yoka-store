import React from 'react';
import { useContent } from './data/content';

/* ثيم الشتاء: التلج والنجمة، ومفتاح واحد بيفتحه من اللوحة.
   الصور الحقيقية بتيجي من components/xmasphoto. */

/* المفتاح الواحد: ثيم الشتاء مفتوح ولا مقفول */
export function useXmas(): boolean {
    const c = useContent();
    return Boolean(c.seasonal.theme);
}

const C = {
    pineD: '#12402D',
    pine: '#1B5A3E',
    pineL: '#2A7551',
    red: '#B22B33',
    redD: '#8E1F27',
    gold: '#D9A94A',
    goldL: '#F0CF87',
    cream: '#FBF5F1',
    skin: '#EBC9AE',
    ink: '#2B2B33',
};

const star = (cx: number, cy: number, r: number) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
        const R = i % 2 ? r * 0.42 : r;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        d += (i ? 'L' : 'M') + (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
};

/* نجمة صغيرة للتاجات */
export function StarIcon({ s = 11, fill = C.gold }: { s?: number; fill?: string }) {
    return (
        <svg width={s} height={s} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d={star(10, 10, 9.5)} fill={fill} />
        </svg>
    );
}

/* ---------- التلج ---------- */
const seed = (n: number, salt: number) => {
    let s = salt;
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
        s = (s * 9301 + 49297) % 233280;
        out.push(s / 233280);
    }
    return out;
};

/* ثلاث طبقات: بعيد بطيء صغير، وسط، وقريب أسرع وأكبر — نفس التكلفة، إحساس أعمق */
const FLAKES = (() => {
    const out: { l: number; d: number; t: number; s: number; k: number; o: number }[] = [];
    /* ١٨ حبيبة بس: ٨ بعيد + ٦ وسط + ٤ قريب. التلج في الهيرو بس،
       فمفيش طبقة شغالة على الصفحة كلها، والمجموع مش بيكسر تليفون ضعيف. */
    const layers = [
        { n: 8, k: 1, sMin: 2, sMax: 3.2, tMin: 22, tMax: 30, o: 0.45 },
        { n: 6, k: 2, sMin: 3.2, sMax: 5, tMin: 15, tMax: 20, o: 0.7 },
        { n: 4, k: 3, sMin: 6, sMax: 8, tMin: 11, tMax: 14, o: 0.85 },
    ];
    layers.forEach((L, li) => {
        const a = seed(L.n * 3, 101 + li * 37);
        for (let i = 0; i < L.n; i++) {
            out.push({
                l: 2 + a[i * 3] * 94,
                d: a[i * 3 + 1] * 22,
                t: L.tMin + a[i * 3 + 2] * (L.tMax - L.tMin),
                s: L.sMin + a[i * 3 + 2] * (L.sMax - L.sMin),
                k: L.k,
                o: L.o,
            });
        }
    });
    return out;
})();

export function Snow({ fixed = false }: { fixed?: boolean } = {}) {
    /* التلج بيقف لوحده لما يخرج من الشاشة أو لما التاب يتخفي،
       فمفيش أنيميشن شغال على الفاضي. مفيش canvas ولا rAF: CSS transform بس. */
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [paused, setPaused] = React.useState(false);
    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let visible = true;
        const sync = () => setPaused(!visible || document.hidden);
        const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            sync();
        });
        io?.observe(el);
        document.addEventListener('visibilitychange', sync);
        sync();
        return () => {
            io?.disconnect();
            document.removeEventListener('visibilitychange', sync);
        };
    }, []);
    return (
        <div ref={ref} data-paused={paused ? '1' : '0'} className={'rk-snow' + (fixed ? ' rk-snow-fixed' : '')} aria-hidden="true">
            {FLAKES.map((f, i) => (
                <i
                    key={i}
                    className={'f' + f.k}
                    style={{
                        insetInlineStart: f.l + '%',
                        animationDelay: '-' + f.d.toFixed(1) + 's',
                        animationDuration: f.t.toFixed(1) + 's',
                        width: f.s.toFixed(1) + 'px',
                        height: f.s.toFixed(1) + 'px',
                        opacity: f.o,
                    }}
                />
            ))}
        </div>
    );
}

