import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCategories, getProduct, getProducts } from './index';
import { type Category, type Product } from './schema';
import { toView, type ProductView } from './view';

type Ctx = {
    products: ProductView[];
    categories: Category[];
    cats: { id: string; label: string }[];
    label: (id: string) => string;
    byId: (id: string) => ProductView | undefined;
    bySlug: (slug: string) => ProductView | undefined;
    featured: ProductView[];
    loading: boolean;
};

const CatalogueCtx = createContext<Ctx | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        Promise.all([getProducts(), getCategories()])
            .then(([p, c]) => {
                if (!alive) return;
                setProducts(p);
                setCategories(c);
            })
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    const value = useMemo<Ctx>(() => {
        const views = products.map((p) => toView(p, categories));
        return {
            products: views,
            categories,
            cats: categories.map((c) => ({ id: c.id, label: c.label })),
            label: (id) => categories.find((c) => c.id === id)?.label ?? '',
            byId: (id) => views.find((v) => v.id === id),
            bySlug: (slug) => views.find((v) => v.slug === slug),
            featured: views.filter((v) => v.featured),
            loading,
        };
    }, [products, categories, loading]);

    return <CatalogueCtx.Provider value={value}>{children}</CatalogueCtx.Provider>;
}

export function useCatalogue() {
    const ctx = useContext(CatalogueCtx);
    if (!ctx) throw new Error('Catalogue is not ready');
    return ctx;
}

/* one product, read through the same seam */
export function useProduct(slug: string) {
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let alive = true;
        setLoading(true);
        getProduct(slug)
            .then((p) => alive && setProduct(p))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [slug]);
    return { product, loading };
}
