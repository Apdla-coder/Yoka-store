import React, { createContext, useContext, useMemo, useState } from 'react';

export type Line = { id: string; variant: string; qty: number };

export type Cart = {
    lines: Line[];
    count: number;
    add: (id: string, variant: string, qty?: number) => void;
    setQty: (id: string, variant: string, qty: number) => void;
    remove: (id: string, variant: string) => void;
};

const CartCtx = createContext<Cart | null>(null);

export function useCart() {
    const cart = useContext(CartCtx);
    if (!cart) throw new Error('Cart is not ready');
    return cart;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [lines, setLines] = useState<Line[]>([]);

    const cart = useMemo<Cart>(() => {
        const add = (id: string, variant: string, qty = 1) =>
            setLines((prev) => {
                const found = prev.find((l) => l.id === id && l.variant === variant);
                if (found) return prev.map((l) => (l === found ? { ...l, qty: l.qty + qty } : l));
                return [...prev, { id, variant, qty }];
            });
        const setQty = (id: string, variant: string, qty: number) =>
            setLines((prev) =>
                qty <= 0
                    ? prev.filter((l) => !(l.id === id && l.variant === variant))
                    : prev.map((l) => (l.id === id && l.variant === variant ? { ...l, qty } : l)),
            );
        const remove = (id: string, variant: string) =>
            setLines((prev) => prev.filter((l) => !(l.id === id && l.variant === variant)));
        return { lines, count: lines.reduce((n, l) => n + l.qty, 0), add, setQty, remove };
    }, [lines]);

    return <CartCtx.Provider value={cart}>{children}</CartCtx.Provider>;
}
