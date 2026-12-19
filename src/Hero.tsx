import React, { useEffect, useRef, useState } from 'react';
import { Link } from './kit';
import { money } from './data';
import renderCream from './photos/render-cream.webp';
import renderSerum from './photos/render-serum.webp';
import renderBlush from './photos/render-blush.webp';
import renderLipstick from './photos/render-lipstick.webp';
import renderPerfume from './photos/render-perfume.webp';

/* Turntable frames: 12 per product, generated from the stills as a small
   perspective orbit (see gen-turn.py). Eager slide 1 only; the rest load
   when their slide becomes active. */
const TURN = import.meta.glob('./photos/turn/*/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
}) as Record<string, string>;

function turnFrames(id: string): string[] {
    const key = '/turn/' + id + '/';
    return Object.keys(TURN)
        .filter((k) => k.indexOf(key) !== -1)
        .sort()
        .map((k) => TURN[k]);
}

export type HeroSlide = {
    id: string;
    word: string;
    kicker: string;
    title: [string, string];
    sub: string;
    price: number;
    name: string;
    render: string;
    frames: string[];
    alt: string;
    field: string;
    fieldDeep: string;
    ink: string;
    glow: string;
    wv: number;
};

export const HERO_SLIDES: HeroSlide[] = [
    {
        id: 'cream',
        word: 'ترطيب',
        wv: 27.0,
        kicker: 'سكين كير',
        title: ['كريم ليلي', 'بيشتغل وانت نايم'],
        sub: 'ترطيب بيفضل لحد الصبح.',
        price: 275,
        name: 'كريم مرطب ليلي',
        render: renderCream,
        frames: turnFrames('cream'),
        alt: 'أنبوب كريم مرطب كريمي على ستاند',
        field: '#B8436A',
        fieldDeep: '#6E1636',
        ink: '#DB8FA8',
        glow: '#FF7FA6',
    },
    {
        id: 'serum',
        word: 'إشراق',
        wv: 28.5,
        kicker: 'سكين كير',
        title: ['سيروم فيتامين سي', 'إشراق يبان'],
        sub: 'قطرة الصبح بتفرق في لون البشرة.',
        price: 320,
        name: 'سيروم فيتامين سي',
        render: renderSerum,
        frames: turnFrames('serum'),
        alt: 'زجاجة سيروم بغطاء نحاسي على ستاند',
        field: '#B8791F',
        fieldDeep: '#5E3A05',
        ink: '#E0A961',
        glow: '#FFC46B',
    },
    {
        id: 'blush',
        word: 'نضارة',
        wv: 30.1,
        kicker: 'مكياج',
        title: ['بلاشر بودرة', 'لون طبيعي'],
        sub: 'ناعم وثابت طول اليوم.',
        price: 240,
        name: 'بلاشر بودرة',
        render: renderBlush,
        frames: turnFrames('blush'),
        alt: 'علبة بلاشر بودرة وردي على ستاند',
        field: '#8B9A1E',
        fieldDeep: '#3F4708',
        ink: '#B6C657',
        glow: '#DCEF6A',
    },
    {
        id: 'lipstick',
        word: 'توهّج',
        wv: 33.0,
        kicker: 'مكياج',
        title: ['أحمر شفاه مطفي', 'من أول مرة'],
        sub: 'لون غامق من غير ما ينشف.',
        price: 190,
        name: 'أحمر شفاه مطفي',
        render: renderLipstick,
        frames: turnFrames('lipstick'),
        alt: 'أحمر شفاه ماروني على ستاند',
        field: '#B03E1C',
        fieldDeep: '#561505',
        ink: '#D4805F',
        glow: '#FF7B4E',
    },
    {
        id: 'perfume',
        word: 'انتعاش',
        wv: 23.1,
        kicker: 'عطور',
        title: ['عطر ورد', 'خفيف للنهار'],
        sub: 'ريحة تفضل معاك اليوم كله.',
        price: 480,
        name: 'عطر ورد',
        render: renderPerfume,
        frames: turnFrames('perfume'),
        alt: 'زجاجة عطر وردية على ستاند',
        field: '#1E5CBE',
        fieldDeep: '#08245C',
        ink: '#6C9DE6',
        glow: '#7FB0FF',
    },
];

const N = HERO_SLIDES.length;

export function Hero() {
    const [index, setIndex] = useState(0);
    const [boot, setBoot] = useState(true);

    const root = useRef<HTMLDivElement | null>(null);
    const track = useRef<HTMLDivElement | null>(null);
    const fields = useRef<(HTMLDivElement | null)[]>([]);
    const prods = useRef<(HTMLDivElement | null)[]>([]);
    const words = useRef<(HTMLDivElement | null)[]>([]);
    const imgs = useRef<(HTMLCanvasElement | null)[]>([]);
    const frameAt = useRef<number[]>(new Array(N).fill(0));
    const pre = useRef<Record<string, HTMLImageElement[]>>({});

    const s = useRef({ w: 0, x0: 0, dx: 0, on: false, index: 0, vx: 0, lastX: 0, lastT: 0, raf: 0, moved: 0 });

    useEffect(() => {
        const t = window.setTimeout(() => setBoot(false), 1700);
        const onResize = () => {
            if (!root.current) return;
            s.current.w = root.current.clientWidth;
            paint(0, false);
        };
        onResize();
        window.addEventListener('resize', onResize);
        return () => {
            window.clearTimeout(t);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    /* Word fit: size each giant word so it spans the slide without ever
       cutting a letter. Measured once with the real font, re-measured on
       resize. No per-frame work. */
    useEffect(() => {
        const fit = () => {
            const vw = root.current ? root.current.clientWidth : window.innerWidth;
            if (!vw) return;
            const ctx = document.createElement('canvas').getContext('2d');
            if (!ctx) return;
            HERO_SLIDES.forEach((sl, i) => {
                const el = words.current[i];
                if (!el) return;
                ctx.font = '900 100px Alexandria, "Noto Sans Arabic", system-ui, sans-serif';
                const w100 = ctx.measureText(sl.word).width || 1;
                const size = Math.min((vw * 0.93) / (w100 / 100), 300);
                el.style.fontSize = size.toFixed(2) + 'px';
            });
        };
        fit();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
        window.addEventListener('resize', fit);
        return () => window.removeEventListener('resize', fit);
    }, []);

    /* Turntable: one rAF loop steps the active product's frame sequence on a
       slow ping-pong, nudged by the drag. Only the active slide's frames are
       touched, so the other four cost nothing until their slide is shown. */
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0;
        const period = 13000;
        const tick = (now: number) => {
            const st = s.current;
            const i = st.index;
            const frames = HERO_SLIDES[i] ? HERO_SLIDES[i].frames : null;
            const cv = imgs.current[i];
            if (frames && frames.length > 1 && cv) {
                const ph = (now % period) / period;
                const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
                const nudge = Math.round((st.dx / (st.w || 1)) * 5);
                const idx = ((Math.round(tri * (frames.length - 1)) + nudge) % frames.length + frames.length) % frames.length;
                const cache = pre.current[HERO_SLIDES[i].id];
                const src = cache && cache[idx];
                if (idx !== frameAt.current[i] && src && src.complete && src.naturalWidth > 0) {
                    const ctx = cv.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(src, 0, 0, cv.width, cv.height);
                        frameAt.current[i] = idx;
                    }
                }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    /* Preload the active slide's sequence, and the neighbour once it is active. */
    useEffect(() => {
        const load = (i: number) => {
            const sl = HERO_SLIDES[i];
            if (!sl) return;
            if (!pre.current[sl.id]) pre.current[sl.id] = [];
            sl.frames.forEach((u, k) => {
                if (pre.current[sl.id][k]) return;
                const im = new Image();
                im.decoding = 'async';
                im.src = u;
                pre.current[sl.id][k] = im;
            });
        };
        const drawFirst = (i: number) => {
            const cv = imgs.current[i];
            const sl = HERO_SLIDES[i];
            if (!cv || !sl) return;
            const first = pre.current[sl.id] && pre.current[sl.id][0];
            const ctx = cv.getContext('2d');
            if (!first || !ctx) return;
            if (first.complete && first.naturalWidth > 0) ctx.drawImage(first, 0, 0, cv.width, cv.height);
            else first.addEventListener('load', () => ctx.drawImage(first, 0, 0, cv.width, cv.height), { once: true });
        };
        const t = window.setTimeout(() => {
            load(index);
            load(index + 1 < N ? index + 1 : 0);
            drawFirst(index);
        }, 300);
        return () => window.clearTimeout(t);
    }, [index]);

    const paint = (dx: number, anim: boolean) => {
        const st = s.current;
        const el = track.current;
        if (!el) return;
        const w = st.w || 1;
        const ease = 'transform 0.62s cubic-bezier(0.2, 0.86, 0.14, 1)';
        el.style.transition = anim ? ease : 'none';
        el.style.transform = `translate3d(${-st.index * w + dx}px, 0, 0)`;
        const progress = st.index - dx / w;
        for (let i = 0; i < N; i++) {
            const f = fields.current[i];
            const p = prods.current[i];
            const wd = words.current[i];
            if (f) f.style.opacity = String(Math.max(0, 1 - Math.abs(progress - i)));
            if (p) {
                p.style.transition = anim ? ease : 'none';
                const rot = i === st.index ? 0 : (dx / w) * 9;
                p.style.transform = `translate3d(${dx * 0.35}px, 0, 0) rotate(${rot.toFixed(2)}deg)`;
            }
            if (wd) {
                wd.style.transition = anim ? ease : 'none';
                wd.style.transform = `translate3d(${dx * 0.15}px, 0, 0)`;
            }
        }
    };

    const schedule = () => {
        if (s.current.raf) return;
        s.current.raf = requestAnimationFrame(() => {
            s.current.raf = 0;
            paint(s.current.dx, false);
        });
    };

    const jump = (i: number) => {
        const next = Math.max(0, Math.min(N - 1, i));
        if (root.current) s.current.w = root.current.clientWidth;
        s.current.index = next;
        s.current.dx = 0;
        setIndex(next);
        paint(0, true);
    };

    useEffect(() => {
        const el = root.current;
        if (!el) return;

        const down = (e: PointerEvent) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            const target = e.target as HTMLElement;
            if (target.closest('a, button')) return;
            const st = s.current;
            st.on = true;
            st.w = el.clientWidth;
            st.x0 = e.clientX;
            st.dx = 0;
            st.moved = 0;
            st.vx = 0;
            st.lastX = e.clientX;
            st.lastT = e.timeStamp;
            el.setPointerCapture?.(e.pointerId);
            el.classList.add('is-held');
        };

        const move = (e: PointerEvent) => {
            const st = s.current;
            if (!st.on) return;
            const dx = e.clientX - st.x0;
            st.dx = dx;
            st.moved = Math.max(st.moved, Math.abs(dx));
            const dt = e.timeStamp - st.lastT;
            if (dt > 0) {
                st.vx = (e.clientX - st.lastX) / dt;
                st.lastX = e.clientX;
                st.lastT = e.timeStamp;
            }
            schedule();
        };

        const up = () => {
            const st = s.current;
            if (!st.on) return;
            st.on = false;
            el.classList.remove('is-held');
            const w = st.w || 1;
            const flick = Math.abs(st.vx) > 0.4;
            let next = st.index;
            if (st.dx < -w * 0.2 || (flick && st.vx < 0)) next = st.index + 1;
            else if (st.dx > w * 0.2 || (flick && st.vx > 0)) next = st.index - 1;
            next = Math.max(0, Math.min(N - 1, next));
            st.index = next;
            st.dx = 0;
            st.vx = 0;
            setIndex(next);
            paint(0, true);
        };

        const click = (e: MouseEvent) => {
            if (s.current.moved > 10) {
                e.stopPropagation();
                e.preventDefault();
            }
        };

        el.addEventListener('pointerdown', down);
        el.addEventListener('pointermove', move, { passive: true });
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('lostpointercapture', up);
        el.addEventListener('click', click, true);
        return () => {
            el.removeEventListener('pointerdown', down);
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerup', up);
            el.removeEventListener('pointercancel', up);
            el.removeEventListener('lostpointercapture', up);
            el.removeEventListener('click', click, true);
        };
    }, []);

    const active = HERO_SLIDES[index];

    return (
        <section
            ref={root}
            className={'rk-h2' + (boot ? ' is-boot' : '')}
            style={{ ['--glow' as string]: active.glow }}
            aria-roledescription="عرض"
            aria-label="منتجات يوكا"
        >
            <div className="rk-h2-fields" aria-hidden="true">
                {HERO_SLIDES.map((sl, i) => (
                    <div
                        key={sl.id}
                        ref={(node) => {
                            fields.current[i] = node;
                        }}
                        className="rk-h2-field"
                        style={{
                            background: `radial-gradient(130% 72% at 50% 16%, ${sl.field} 0%, ${sl.fieldDeep} 100%)`,
                            opacity: i === 0 ? 1 : 0,
                        }}
                    />
                ))}
            </div>

            <div className="rk-h2-track" ref={track}>
                {HERO_SLIDES.map((sl, i) => (
                    <div className="rk-h2-slide" key={sl.id} aria-hidden={i !== index}>
                        <div className="rk-h2-copy">
                            <span className="rk-h2-kicker">{sl.kicker}</span>
                            <h2 className="rk-h2-title">
                                <span>{sl.title[0]}</span>
                                <span>{sl.title[1]}</span>
                            </h2>
                            <p className="rk-h2-sub">{sl.sub}</p>
                            <div className="rk-h2-cta">
                                <Link to={'/product/' + sl.id} className="rk-h2-pill">
                                    اشتري
                                </Link>
                                <span className="rk-h2-price">
                                    {money(sl.price)} <i>ج.م</i>
                                </span>
                            </div>
                        </div>

                        <div
                            className="rk-h2-word"
                            ref={(node) => {
                                words.current[i] = node;
                            }}
                            style={{ color: sl.ink, fontSize: `min(${sl.wv}vw, 205px)` }}
                            data-word={sl.word}
                            aria-hidden="true"
                        >
                            {sl.word}
                        </div>

                        <div
                            className="rk-h2-pool"
                            style={{ ['--glow' as string]: sl.glow, ['--pool' as string]: sl.fieldDeep }}
                            aria-hidden="true"
                        />

                        <div
                            className="rk-h2-prod"
                            ref={(node) => {
                                prods.current[i] = node;
                            }}
                        >
                            <div className="rk-h2-float">
                                <div className="rk-h2-tilt">
                                    <canvas
                                        ref={(node) => {
                                            imgs.current[i] = node;
                                        }}
                                        width={560}
                                        height={560}
                                        role="img"
                                        aria-label={sl.alt}
                                    />
                                </div>
                            </div>
                            <span className="rk-h2-shadow" aria-hidden="true" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="rk-h2-dots" role="group" aria-label="البانرات">
                {HERO_SLIDES.map((sl, i) => (
                    <button
                        key={sl.id}
                        type="button"
                        className="rk-h2-dot"
                        aria-label={'البانر ' + (i + 1) + ' ' + sl.name}
                        aria-pressed={i === index}
                        onClick={() => jump(i)}
                    />
                ))}
            </div>
        </section>
    );
}
