/* One product schema. The storefront, the admin page and any future
   backend all speak this shape and nothing else. */

export type Currency = 'EGP';

export type Category = {
    id: string; // 'makeup'
    slug: string; // 'makeup'
    label: string; // 'مكياج'
    order: number;
};

export type Colorway = {
    field: string; // main colour field
    fieldDeep: string; // gradient end
    ink: string; // giant word colour
    glow: string; // pool glow
    word: string; // the giant word itself
};

export type Variant = {
    id: string; // '50-ml'
    label: string; // '50 مل'
    stock?: number | null;
    price?: number | null; // سعر المقاس لو مختلف عن سعر المنتج
};

export type ImageAsset = {
    url: string;
    alt: string;
    role: 'render' | 'photo';
};

export type Fact = { label: string; value: string };

/* عنصر في جاليري المنتج: صورة أو فيديو واحد، بالترتيب اللي يختاره من اللوحة */
export type MediaItem = { t: 'image' | 'video'; url: string; poster?: string };

export type Product = {
    id: string;
    slug: string;
    name: string;
    tagline: string; // the second line of the hero headline
    short: string; // one line, under the title
    description: string; // the long copy
    category: string; // Category.id
    price: number;
    compareAt: number | null; // old price, null when there is no discount
    currency: Currency;
    images: ImageAsset[];
    colorway: Colorway;
    variantLabel: string;
    variants: Variant[];
    available: boolean;
    stock: number | null; // null = not tracked
    featured: boolean;
    order: number; // sort order inside the shop
    facts: Fact[];
    badge: string | null;
    media?: MediaItem[];
};

export type ProductQuery = {
    category?: string;
    available?: boolean;
    featured?: boolean;
    limit?: number;
};

/* The seam. Every read in the app goes through this interface.
   Today it is backed by the local seed file; swapping to Supabase means
   writing one more implementation and changing one line in ./index.ts. */
export type CatalogueSource = {
    getCategories(): Promise<Category[]>;
    getProducts(query?: ProductQuery): Promise<Product[]>;
    getProduct(slug: string): Promise<Product | null>;
    getFeatured(limit?: number): Promise<Product[]>;
};
