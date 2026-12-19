import { useEffect } from 'react';

/**
 * Reveal-on-scroll without a library or a scroll listener.
 * One IntersectionObserver per page, unobserving each element once it has
 * played, and it only ever toggles a class: the movement itself is a CSS
 * opacity/transform transition, so nothing is measured or laid out per frame.
 * With reduced motion the elements are visible from the start (see style.css).
 */
export function useReveal(key: string) {
    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (nodes.length === 0) return;
        if (typeof IntersectionObserver === 'undefined') {
            nodes.forEach((n) => n.classList.add('is-in'));
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            },
            { rootMargin: '0px 0px -10% 0px', threshold: 0.06 },
        );
        nodes.forEach((n) => io.observe(n));
        return () => io.disconnect();
    }, [key]);
}
