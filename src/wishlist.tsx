import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

/* Saved products, kept on the phone the same way the cart is, so a reload or a
   closed tab does not lose them. Ids only: the catalogue is the source of truth
   for anything else. */

type Wish = {
    ids: string[];
    has: (id: string) => boolean;
    toggle: (id: string) => void;
    remove: (id: string) => void;
};

const Ctx = createContext<Wish | null>(null);

export function useWishlist() {
    const w = useContext(Ctx);
    if (!w) throw new Error('Wishlist is not ready');
    return w;
}

const KEY = 'yoka:wishlist';

function read(): string[] {
    try {
        const raw = window.localStorage.getItem(KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((x): x is string => typeof x === 'string');
    } catch {
        return [];
    }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const [ids, setIds] = useState<string[]>(read);

    useEffect(() => {
        try {
            window.localStorage.setItem(KEY, JSON.stringify(ids));
        } catch {}
    }, [ids]);

    const value = useMemo<Wish>(
        () => ({
            ids,
            has: (id) => ids.includes(id),
            toggle: (id) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
            remove: (id) => setIds((prev) => prev.filter((x) => x !== id)),
        }),
        [ids],
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function HeartIcon({ on }: { on: boolean }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
                d="M12 20.5 4.7 13.4a4.6 4.6 0 0 1 0-6.6 4.8 4.8 0 0 1 6.7 0l.6.6.6-.6a4.8 4.8 0 0 1 6.7 0 4.6 4.6 0 0 1 0 6.6Z"
                fill={on ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
        </svg>
    );
}
