/* Local adapter: the seed file behind the async seam.
   Every function is already async and returns plain serialisable objects,
   so a Supabase adapter can replace this file with the same signatures. */

import { categories, products } from './products';
import { type CatalogueSource, type ProductQuery } from './schema';

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export const localCatalogue: CatalogueSource = {
    async getCategories() {
        return [...categories].sort(byOrder);
    },

    async getProducts(query: ProductQuery = {}) {
        let rows = [...products].sort(byOrder);
        if (query.category) rows = rows.filter((p) => p.category === query.category);
        if (query.available !== undefined) rows = rows.filter((p) => p.available === query.available);
        if (query.featured !== undefined) rows = rows.filter((p) => p.featured === query.featured);
        if (query.limit) rows = rows.slice(0, query.limit);
        return rows;
    },

    async getProduct(slug: string) {
        return products.find((p) => p.slug === slug) ?? null;
    },

    async getFeatured(limit = 5) {
        return [...products].filter((p) => p.featured).sort(byOrder).slice(0, limit);
    },
};
