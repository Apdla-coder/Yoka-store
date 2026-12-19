import React, { useEffect, useState } from 'react';

/* The site is served from a sub-path on GitHub Pages, so every URL the router
   produces and every URL it reads is measured from that base, not the domain
   root. Both forms work: /Yoka-store/shop (real path, survives a hard load and
   a share) and /Yoka-store/#/shop (the older hash form, still honoured). */
const BASE = '/Yoka-store';
const NAV = 'yoka:navigate';

function stripBase(p: string) {
    let out = p;
    if (BASE && out.startsWith(BASE)) out = out.slice(BASE.length);
    if (out === '') return '/';
    if (!out.startsWith('/')) out = '/' + out;
    if (out.length > 1 && out.endsWith('/')) out = out.slice(0, -1);
    return out;
}

function currentPath() {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash !== '') return hash.startsWith('/') ? hash : '/' + hash;
    return stripBase(window.location.pathname);
}

export function hrefFor(to: string) {
    return BASE + (to === '/' ? '/' : to);
}

export function usePath() {
    const [path, setPath] = useState(currentPath);
    useEffect(() => {
        const onChange = () => setPath(currentPath());
        window.addEventListener('popstate', onChange);
        window.addEventListener('hashchange', onChange);
        window.addEventListener(NAV, onChange);
        return () => {
            window.removeEventListener('popstate', onChange);
            window.removeEventListener('hashchange', onChange);
            window.removeEventListener(NAV, onChange);
        };
    }, []);
    return path;
}

export function go(to: string) {
    if (currentPath() === to) return;
    window.history.pushState({}, '', hrefFor(to));
    window.dispatchEvent(new Event(NAV));
}

export function Link({
    to,
    className,
    children,
    onClick,
    style,
    ...rest
}: {
    to: string;
    className?: string;
    children: React.ReactNode;
    onClick?: (e: React.MouseEvent) => void;
    style?: React.CSSProperties;
} & Record<string, unknown>) {
    return (
        <a
            href={hrefFor(to)}
            className={className}
            style={style}
            {...rest}
            onClick={(e) => {
                if (onClick) onClick(e);
                if (e.defaultPrevented) return;
                e.preventDefault();
                go(to);
            }}
        >
            {children}
        </a>
    );
}

export function FileCard({
    children,
    lang,
    dir,
}: {
    children: React.ReactNode;
    lang?: string;
    dir?: 'rtl' | 'ltr';
}) {
    return (
        <div className="file-card" lang={lang} dir={dir}>
            {children}
        </div>
    );
}

export function Closing({ children }: { children: React.ReactNode }) {
    return <p className="file-closing">{children}</p>;
}
