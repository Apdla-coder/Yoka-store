import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Line = { id: string; variant: string; qty: number; price?: number | null };

export type Cart = {
    lines: Line[];
    count: number;
    add: (id: string, variant: string, qty?: number, price?: number | null) => void;
    setQty: (id: string, variant: string, qty: number) => void;
    remove: (id: string, variant: string) => void;
    clear: () => void;
};

const CartCtx = createContext<Cart | null>(null);

export function useCart() {
    const cart = useContext(CartCtx);
    if (!cart) throw new Error('Cart is not ready');
    return cart;
}

const KEY = 'yoka:cart';

function read(): Line[] {
    try {
        const raw = window.localStorage.getItem(KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((l) => l && typeof l.id === 'string' && typeof l.variant === 'string' && Number(l.qty) > 0)
            .map((l) => ({
                id: l.id,
                variant: l.variant,
                qty: Math.min(99, Math.round(Number(l.qty))),
                price: typeof l.price === 'number' && l.price > 0 ? l.price : null,
            }));
    } catch {
        return [];
    }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [lines, setLines] = useState<Line[]>(read);
    useEffect(() => {
        try {
            window.localStorage.setItem(KEY, JSON.stringify(lines));
        } catch {}
    }, [lines]);

    const cart = useMemo<Cart>(() => {
        const add = (id: string, variant: string, qty = 1, price: number | null = null) =>
            setLines((prev) => {
                const found = prev.find((l) => l.id === id && l.variant === variant);
                if (found) return prev.map((l) => (l === found ? { ...l, qty: l.qty + qty, price: price ?? l.price ?? null } : l));
                return [...prev, { id, variant, qty, price: price ?? null }];
            });
        const setQty = (id: string, variant: string, qty: number) =>
            setLines((prev) =>
                qty <= 0
                    ? prev.filter((l) => !(l.id === id && l.variant === variant))
                    : prev.map((l) => (l.id === id && l.variant === variant ? { ...l, qty } : l)),
            );
        const remove = (id: string, variant: string) =>
            setLines((prev) => prev.filter((l) => !(l.id === id && l.variant === variant)));
        const clear = () => setLines([]);
        return { lines, count: lines.reduce((n, l) => n + l.qty, 0), add, setQty, remove, clear };
    }, [lines]);

    return <CartCtx.Provider value={cart}>{children}</CartCtx.Provider>;
}
