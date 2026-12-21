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


