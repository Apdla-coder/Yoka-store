import React, { useEffect, useRef, useState } from 'react';
import { Link } from './kit';
import { money } from './data';
import renderCream from './photos/render-cream.webp';
import renderSerum from './photos/render-serum.webp';
import renderBlush from './photos/render-blush.webp';
import renderLipstick from './photos/render-lipstick.webp';
import renderPerfume from './photos/render-perfume.webp';


export type HeroSlide = {
    id: string;
    word: string;
    kicker: string;
    title: [string, string];
    sub: string;
    price: number;
    name: string;
    render: string;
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
       cutting a letter. Measured in the real element (same class, same
       cascade), re-measured on resize and after the webfonts land. */
    useEffect(() => {
        const probe = document.createElement('span');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText =
            "position:absolute;left:0;top:-9999px;visibility:hidden;white-space:nowrap;line-height:1;" +
            "font-family:'Alexandria','Almarai',system-ui,sans-serif;font-weight:900;letter-spacing:0;font-size:100px;";
        document.body.appendChild(probe);
        const fit = () => {
            const vw = root.current ? root.current.clientWidth : window.innerWidth;
            if (!vw) return;
            HERO_SLIDES.forEach((sl, i) => {
                const el = words.current[i];
                if (!el) return;
                probe.textContent = sl.word;
                const w100 = probe.getBoundingClientRect().width || 1;
                const size = Math.min((vw * 0.93) / (w100 / 100), 300);
                el.style.fontSize = size.toFixed(2) + 'px';
            });
        };
        fit();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
        window.addEventListener('resize', fit);
        return () => {
            window.removeEventListener('resize', fit);
            probe.remove();
        };
    }, []);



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
                                    <img src={sl.render} alt={sl.alt} draggable={false} decoding="async" />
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
