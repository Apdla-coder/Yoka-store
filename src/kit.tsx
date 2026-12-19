import React, { useEffect, useState } from 'react';

function currentPath() {
    const hash = window.location.hash.replace(/^#/, '');
    return hash === '' ? '/' : hash;
}

export function usePath() {
    const [path, setPath] = useState(currentPath);
    useEffect(() => {
        const onChange = () => setPath(currentPath());
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    return path;
}

export function go(to: string) {
    if (currentPath() === to) return;
    window.location.hash = to;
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
            href={'#' + to}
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
