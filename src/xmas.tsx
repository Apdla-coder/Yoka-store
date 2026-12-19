import React from 'react';
import { useContent } from './data/content';

/* ثيم الشتاء والكريسماس: كل الرسم هنا متجه ومرسوم للمتجر نفسه.
   مفيش صور، مفيش إيموجي، مفيش مكتبة. الألوان من هوية يوكا ومعاها
   أخضر صنوبري غامق وأحمر دافي وذهبي، وكلها على الكريمي. */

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

/* شجرة معلّقة بكرة ونجمة — الأبعاد من 100×130 */
export function Tree({ h = 150, className = '' }: { h?: number; className?: string }) {
    const w = (h * 100) / 130;
    return (
        <svg className={className} width={w} height={h} viewBox="0 0 100 130" aria-hidden="true" focusable="false">
            <rect x="44" y="104" width="12" height="22" rx="3" fill="#7A4A2B" />
            <path d="M50 6 Q53 6 55 10 L71 36 Q74 41 68 41 L32 41 Q26 41 29 36 Z" fill={C.pineL} />
            <path d="M50 32 L82 74 Q85 79 79 79 L21 79 Q15 79 18 74 Z" fill={C.pine} />
            <path d="M50 64 L93 110 Q96 115 90 115 L10 115 Q4 115 7 110 Z" fill={C.pineD} />
            <path d={star(50, 11, 8.5)} fill={C.gold} />
            <path d="M27 52 Q50 62 73 50" stroke={C.goldL} strokeWidth="1.4" fill="none" opacity=".55" />
            <path d="M20 90 Q50 102 82 88" stroke={C.goldL} strokeWidth="1.4" fill="none" opacity=".55" />
            <circle cx="36" cy="34" r="3.2" fill={C.red} />
            <circle cx="62" cy="33" r="2.8" fill={C.gold} />
            <circle cx="29" cy="62" r="3.4" fill={C.gold} />
            <circle cx="51" cy="68" r="3" fill={C.cream} />
            <circle cx="72" cy="60" r="3.2" fill={C.red} />
            <circle cx="24" cy="96" r="3.8" fill={C.red} />
            <circle cx="49" cy="94" r="3.2" fill={C.gold} />
            <circle cx="73" cy="100" r="3.8" fill={C.cream} />
            <circle cx="88" cy="90" r="2.8" fill={C.gold} />
            <circle cx="40" cy="52" r="1.6" fill={C.goldL} />
            <circle cx="60" cy="80" r="1.6" fill={C.goldL} />
            <circle cx="34" cy="84" r="1.6" fill={C.goldL} />
        </svg>
    );
}

/* بابا نويل — الأبعاد من 64×96 */
export function Santa({ h = 96, className = '' }: { h?: number; className?: string }) {
    const w = (h * 64) / 96;
    return (
        <svg className={className} width={w} height={h} viewBox="0 0 64 96" aria-hidden="true" focusable="false">
            <path d="M20 80 h10 v9 q0 4 -5 4 h-4 q-5 0 -5 -4 v-5 q0 -4 4 -4 z" fill={C.ink} />
            <path d="M44 80 h-10 v9 q0 4 5 4 h4 q5 0 5 -4 v-5 q0 -4 -4 -4 z" fill={C.ink} />
            <path d="M16 42 q16 -7 32 0 q3 2 3 6 l2 30 q-19 6 -42 0 l2 -30 q0 -4 3 -6 z" fill={C.red} />
            <path d="M13 74 q19 7 38 0 l0 6 q-19 7 -38 0 z" fill={C.cream} />
            <path d="M15 44 q-7 6 -6 16" stroke={C.red} strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M49 44 q7 6 6 16" stroke={C.red} strokeWidth="10" fill="none" strokeLinecap="round" />
            <circle cx="9" cy="63" r="5" fill={C.cream} />
            <circle cx="55" cy="63" r="5" fill={C.cream} />
            <rect x="14" y="58" width="36" height="8" rx="2.5" fill={C.ink} />
            <rect x="27" y="56" width="10" height="12" rx="2" fill={C.gold} />
            <path d="M21 24 q11 -3 22 0 q2 15 -4 22 q-7 6 -14 0 q-6 -7 -4 -22 z" fill={C.cream} />
            <ellipse cx="32" cy="24" rx="9.5" ry="9" fill={C.skin} />
            <circle cx="28" cy="23" r="1.5" fill={C.ink} />
            <circle cx="36" cy="23" r="1.5" fill={C.ink} />
            <path d="M26 27 q6 -2 12 0 q-3 4 -6 4 q-3 0 -6 -4 z" fill={C.cream} />
            <circle cx="32" cy="27.5" r="2.4" fill="#D96A6A" />
            <path d="M12 17 q0 -6 9 -6 q12 2 24 0 q9 0 9 6 q-21 6 -42 0 z" fill={C.cream} />
            <path d="M15 15 q2 -13 17 -13 q13 0 14 11 q-16 5 -31 2 z" fill={C.red} />
            <path d="M50 11 q10 -4 12 4 q-5 4 -12 2 z" fill={C.red} />
            <circle cx="63" cy="16" r="4.4" fill={C.cream} />
            <circle cx="32" cy="46" r="1.7" fill={C.cream} />
            <circle cx="32" cy="52" r="1.7" fill={C.cream} />
        </svg>
    );
}

/* علبة هدية بشريطة — الأبعاد من 80×80 */
export function Gift({ h = 72, tone = 'red', className = '' }: { h?: number; tone?: 'red' | 'pine' | 'gold'; className?: string }) {
    const body = tone === 'pine' ? C.pine : tone === 'gold' ? C.gold : C.red;
    const lid = tone === 'pine' ? C.pineD : tone === 'gold' ? '#B98B31' : C.redD;
    const rib = tone === 'gold' ? C.cream : C.gold;
    return (
        <svg className={className} width={h} height={h} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
            <rect x="8" y="26" width="64" height="46" rx="5" fill={body} />
            <rect x="4" y="18" width="72" height="16" rx="4" fill={lid} />
            <rect x="34" y="18" width="12" height="54" fill={rib} />
            <path d="M40 18 Q26 6 22 14 Q20 20 40 18 Z" fill={rib} />
            <path d="M40 18 Q54 6 58 14 Q60 20 40 18 Z" fill={rib} />
            <circle cx="40" cy="17" r="4" fill={C.goldL} />
        </svg>
    );
}

/* كورة معلّقة — الأبعاد من 40×56 */
export function Bauble({ h = 56, tone = 'red', className = '' }: { h?: number; tone?: 'red' | 'pine' | 'gold' | 'cream'; className?: string }) {
    const fill = tone === 'pine' ? C.pine : tone === 'gold' ? C.gold : tone === 'cream' ? C.cream : C.red;
    return (
        <svg className={className} width={(h * 40) / 56} height={h} viewBox="0 0 40 56" aria-hidden="true" focusable="false">
            <path d="M20 0 V8" stroke={C.gold} strokeWidth="1.6" />
            <rect x="16" y="6" width="8" height="6" rx="2" fill={C.gold} />
            <circle cx="20" cy="30" r="17" fill={fill} />
            <ellipse cx="14" cy="23" rx="5" ry="7" fill={C.cream} opacity=".45" transform="rotate(-20 14 23)" />
            <rect x="4" y="26" width="32" height="3" rx="1.5" fill={C.goldL} opacity=".8" />
        </svg>
    );
}

/* غصن صنوبر بكور معلّقة — من 90×52 */
export function Sprig({ w = 90, className = '' }: { w?: number; className?: string }) {
    const needles = [];
    for (let i = 0; i < 6; i++) {
        const x = 14 + i * 12;
        const y = 36 - i * 4.4;
        needles.push(
            <g key={i}>
                <path d={`M${x} ${y} L${x - 9} ${y - 16} L${x - 1} ${y - 5} Z`} fill={C.pineD} />
                <path d={`M${x} ${y} L${x + 9} ${y - 16} L${x + 1} ${y - 5} Z`} fill={C.pine} />
                <path d={`M${x} ${y} L${x - 5} ${y - 17} L${x + 3} ${y - 8} Z`} fill={C.pineL} opacity=".75" />
            </g>,
        );
    }
    return (
        <svg className={className} width={w} height={(w * 52) / 90} viewBox="0 0 90 52" aria-hidden="true" focusable="false">
            <path d="M6 40 Q40 34 84 12" stroke={C.pineD} strokeWidth="2" fill="none" strokeLinecap="round" />
            {needles}
            <path d="M62 22 v5" stroke={C.gold} strokeWidth="1.4" />
            <circle cx="62" cy="32" r="4.6" fill={C.red} />
            <path d="M36 31 v4" stroke={C.gold} strokeWidth="1.2" />
            <circle cx="36" cy="40" r="3.2" fill={C.gold} />
        </svg>
    );
}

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

export function Snow() {
    return (
        <div className="rk-snow" aria-hidden="true">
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

/* ---------- مشهد الهيرو: الشجرة والهدايا وبابا نويل على أرضية المنتج ---------- */
export function HeroScene() {
    return (
        <div className="rk-xmas-hero" aria-hidden="true">
            <span className="rk-xmas-ground" />
            <Tree h={152} className="rk-xmas-tree" />
            <span className="rk-xmas-gifts">
                <Gift h={44} tone="red" className="rk-xg1" />
                <Gift h={33} tone="pine" className="rk-xg2" />
                <Gift h={25} tone="gold" className="rk-xg3" />
            </span>
            <Santa h={98} className="rk-xmas-santa" />
        </div>
    );
}

/* ---------- كرات معلّقة من حد القسم ---------- */
export function HangingBaubles() {
    return (
        <div className="rk-win-baubles" aria-hidden="true">
            <Bauble h={52} tone="red" className="rk-bb1" />
            <Bauble h={40} tone="gold" className="rk-bb2" />
            <Bauble h={58} tone="pine" className="rk-bb3" />
            <Bauble h={34} tone="cream" className="rk-bb4" />
        </div>
    );
}

/* ---------- علب هدايا جانب كلام القسم ---------- */
export function GiftCluster() {
    return (
        <div className="rk-win-art" aria-hidden="true">
            <Gift h={54} tone="pine" className="rk-ga1" />
            <Gift h={42} tone="red" className="rk-ga2" />
            <Gift h={32} tone="gold" className="rk-ga3" />
        </div>
    );
}

/* ---------- زينة رأس صفحة المتجر ---------- */
export function ShopOrn() {
    return (
        <span className="rk-shop-orn" aria-hidden="true">
            <Sprig w={72} className="rk-orn-sprig" />
            <Bauble h={26} tone="red" className="rk-orn-bauble" />
        </span>
    );
}
