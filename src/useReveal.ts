import { useEffect } from 'react';

/**
 * Reveal-on-scroll without a library and without per-frame work.
 * One IntersectionObserver plays each block once and then unobserves it; the
 * movement itself is a CSS opacity/transform transition, so nothing is
 * measured or laid out per frame. A debounced sweep after scrolling stops is
 * the safety net: if a fast fling or a jump scrolls past a block without the
 * observer ever seeing it intersect, the block is revealed anyway instead of
 * staying invisible. With reduced motion the blocks are visible from the
 * start (see style.css).
 */
export function useReveal(key: string) {
    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (nodes.length === 0) return;

        const show = (n: HTMLElement) => n.classList.add('is-in');

        if (typeof IntersectionObserver === 'undefined') {
            nodes.forEach(show);
            return;
        }

        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    show(entry.target as HTMLElement);
                    io.unobserve(entry.target);
                }
            },
            { rootMargin: '0px 0px -10% 0px', threshold: 0.06 },
        );
        nodes.forEach((n) => io.observe(n));

        // safety net: one pass, only after scrolling has settled
        let timer = 0;
        const sweep = () => {
            const vh = window.innerHeight || 0;
            for (const n of nodes) {
                if (n.classList.contains('is-in')) continue;
                const r = n.getBoundingClientRect();
                if (r.bottom <= vh * 0.96) {
                    show(n);
                    io.unobserve(n);
                }
            }
        };
        const onScroll = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(sweep, 140);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            io.disconnect();
        };
    }, [key]);
}
