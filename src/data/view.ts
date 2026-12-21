/* Presentation view of a product. Derived from the canonical schema only:
   nothing here invents a field the admin page cannot set. */

import { type Category, type MediaItem, type Product } from './schema';

export type ProductView = {
    id: string;
    slug: string;
    name: string;
    cat: string;
    catLabel: string;
    price: number;
    was: number | null;
    render: string;
    photo: string;
    alt: string;
    size: string;
    badge: string | null;
    featured: boolean;
    available: boolean;
    stock: number | null;
    variantLabel: string;
    variants: string[];
    variantRows: { id: string; label: string; price: number | null; stock: number | null }[];
    tagline: string;
    short: string;
    long: string;
    facts: { label: string; value: string }[];
    media: MediaItem[];
    colorway: Product['colorway'];
};

export function toView(p: Product, categories: Category[]): ProductView {
    const render = p.images.find((i) => i.role === 'render') ?? p.images[0];
    const photo = p.images.find((i) => i.role === 'photo') ?? render;
    return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        cat: p.category,
        catLabel: categories.find((c) => c.id === p.category)?.label ?? '',
        price: p.price,
        was: p.compareAt,
        render: render?.url ?? '',
        photo: photo?.url ?? '',
        alt: render?.alt ?? p.name,
        size: p.variants[0]?.label ?? '',
        badge: p.badge,
        featured: p.featured,
        available: p.available,
        stock: p.stock,
        variantLabel: p.variantLabel,
        variants: p.variants.map((v) => v.label),
        variantRows: p.variants.map((v) => ({
            id: v.id,
            label: v.label,
            price: typeof v.price === 'number' && v.price > 0 ? v.price : null,
            stock: typeof v.stock === 'number' ? v.stock : null,
        })),
        tagline: p.tagline,
        short: p.short,
        long: p.description,
        facts: p.facts,
        media: p.media ?? [],
        colorway: p.colorway,
    };
}
