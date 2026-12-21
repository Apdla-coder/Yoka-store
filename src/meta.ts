import { useEffect } from 'react';
import { DEFAULTS, type Doc } from './data/content';

/* One place that keeps the browser tab, the search snippet and the share card
   in step with the route. Arabic everywhere, the demo nature stated once. */

const SITE = 'YOKA STORE';
const BASE = 'https://apdla-coder.github.io/Yoka-store';

type Extra = { productName?: string; doc?: Doc };

const FIXED: Record<string, { t: string; d: string }> = {
    '/': { t: 'YOKA STORE — مستحضرات تجميل مختارة', d: 'متجر يوكا ستور: سبع منتجات مختارة للبشرة والشعر، بأسعار مكتوبة وشحن لكل المحافظات. واجهة تجريبية.' },
    '/shop': { t: 'كل المنتجات — YOKA STORE', d: 'كل منتجات يوكا ستور في صفحة واحدة، مع بحث وترتيب بالسعر.' },
    '/cart': { t: 'السلة — YOKA STORE', d: 'اللي اخترته من يوكا ستور، والشحن والاستبدال قبل ما تكمل.' },
    '/checkout': { t: 'إتمام الطلب — YOKA STORE', d: 'أربع خطوات بسيطة: بياناتك، المراجعة، التأكيد. واجهة تجريبية بدون دفع حقيقي.' },
    '/wishlist': { t: 'المفضلة — YOKA STORE', d: 'المنتجات اللي حفظتها في يوكا ستور، بترجع ليها في أي وقت.' },
    '/admin': { t: 'لوحة الإدارة — YOKA STORE', d: 'إدارة منتجات وأوردرات متجر يوكا ستور.' },
    '/consult': { t: 'مستشار YOKA — إيه اللي يناسب بشرتك', d: 'اكتبي مشكلتك في البشرة والمستشار يرشحلك من منتجات يوكا ستور. نسخة تجريبية بدون تشخيص طبي.' },
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
    }
    el.setAttribute('content', content);
}

export function useMeta(path: string, extra: Extra = {}) {
    useEffect(() => {
        const doc = extra.doc || DEFAULTS.docs[path];
        const fixed = FIXED[path];
        let title = SITE;
        let desc = 'واجهة تجريبية لمتجر YOKA STORE.';
        if (fixed) {
            title = fixed.t;
            desc = fixed.d;
        } else if (doc) {
            title = `${doc.title} — ${SITE}`;
            desc = doc.lede;
        } else if (path.startsWith('/product/')) {
            const name = extra.productName || 'منتج';
            title = `${name} — ${SITE}`;
            desc = `${name} من يوكا ستور، بأسعار مكتوبة وشحن لكل المحافظات.`;
        } else {
            // anything the router cannot place lands on the not-found screen
            title = `الصفحة مش موجودة — ${SITE}`;
            desc = 'الصفحة اللي بتدور عليها مش موجودة في يوكا ستور. ارجع للمنتجات أو للرئيسية.';
        }

        document.title = title;
        setMeta('name', 'description', desc);
        setMeta('property', 'og:title', title);
        setMeta('property', 'og:description', desc);
        setMeta('property', 'og:type', path.startsWith('/product/') ? 'product' : 'website');
        setMeta('property', 'og:site_name', SITE);
        setMeta('property', 'og:url', BASE + (path === '/' ? '/' : path));
        setMeta('property', 'og:image', BASE + '/og.png');
        setMeta('property', 'og:image:width', '1200');
        setMeta('property', 'og:image:height', '630');
        setMeta('name', 'twitter:card', 'summary_large_image');
        setMeta('name', 'twitter:title', title);
        setMeta('name', 'twitter:description', desc);
        setMeta('name', 'twitter:image', BASE + '/og.png');
    }, [path, extra.productName, extra.doc]);
}
