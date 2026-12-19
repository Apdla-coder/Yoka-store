/* The one place the source is chosen. Swapping to Supabase:

   import { supabaseCatalogue } from './adapter-supabase';
   export const catalogue: CatalogueSource = supabaseCatalogue;

   Nothing else in the app changes: same function names, same arguments,
   same return shapes, still async. */

import { supabaseCatalogue } from './adapter-supabase';
import { type CatalogueSource } from './schema';

export const catalogue: CatalogueSource = supabaseCatalogue;

export const getCategories = () => catalogue.getCategories();
export const getProducts = (q?: Parameters<CatalogueSource['getProducts']>[0]) => catalogue.getProducts(q);
export const getProduct = (slug: string) => catalogue.getProduct(slug);
export const getFeatured = (limit?: number) => catalogue.getFeatured(limit);

export * from './schema';
