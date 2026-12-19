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
    const layers = [
        { n: 15, k: 1, sMin: 2, sMax: 3.2, tMin: 20, tMax: 28, o: 0.5 },
        { n: 11, k: 2, sMin: 3.2, sMax: 5, tMin: 13, tMax: 18, o: 0.8 },
        { n: 7, k: 3, sMin: 6, sMax: 8, tMin: 9, tMax: 12, o: 0.95 },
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
    return (
        <div className={'rk-snow' + (fixed ? ' rk-snow-fixed' : '')} aria-hidden="true">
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

