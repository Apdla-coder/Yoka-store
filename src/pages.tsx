import React from 'react';
import { Link } from './kit';
import { DEFAULTS, useContent, type Doc } from './data/content';

/* The store's own pages: same type system and the same calm field as the rest
   of the shop, one real route each, reachable by a direct link. */

/* الصفحات نفسها ثابتة، ونصوصها بتيجي من المحتوى (وبتتعدل من اللوحة). */
export const DOC_SLUGS = ['/about', '/returns', '/shipping', '/faq', '/contact'];


export const LINKS: { to: string; label: string }[] = [
    { to: '/about', label: 'من نحن؟' },
    { to: '/returns', label: 'الاستبدال والاسترجاع' },
    { to: '/shipping', label: 'الشحن والتوصيل' },
    { to: '/faq', label: 'الأسئلة الشائعة' },
    { to: '/contact', label: 'تواصل معانا' },
];

export function StorePage({ slug }: { slug: string }) {
    const content = useContent();
    const doc: Doc | undefined = content.docs[slug] || DEFAULTS.docs[slug];
    if (!doc) return null;
    return (
        <main className="rk-doc" dir="rtl">
            <div className="rk-dochead">
                <Link to="/" className="rk-coback">
                    → المتجر
                </Link>
                <h1>{doc.title}</h1>
                <p className="rk-doclede">{doc.lede}</p>
            </div>
            <div className="rk-cocard rk-docbody">
                {doc.sections.map((s, i) => (
                    <section key={i}>
                        {s.h && <h2>{s.h}</h2>}
                        {s.p?.map((t, j) => (
                            <p key={j}>{t}</p>
                        ))}
                        {s.list && (
                            <ul>
                                {s.list.map((t, j) => (
                                    <li key={j}>{t}</li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </div>
        </main>
    );
}
