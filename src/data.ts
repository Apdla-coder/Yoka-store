/* Store-wide constants and formatting. Product data lives in ./data/. */

export { type Category, type Product, type Colorway, type Variant } from './data/schema';
export { toView, type ProductView } from './data/view';

export const SHIPPING = 45;
export const FREE_OVER = 600;

export function money(n: number) {
    return n.toLocaleString('en-US');
}
