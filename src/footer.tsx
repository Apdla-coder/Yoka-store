import React from 'react';
import { Link } from './kit';
import { BrandSeal } from './Brand';
import { LINKS } from './pages';
import { useContent } from './data/content';

/* One footer for the whole shop: the five store pages always in the same 3+2
   shape, the page you are on marked rather than dropped. */
export function Footer({ path }: { path: string }) {
    const here = (to: string) => path === to;
    const { texts } = useContent();
    const social = (texts.social || []).filter((s) => s && s.u);
    return (
        <footer className="rk-foot" dir="rtl">
            <div className="rk-footbrand">
                <BrandSeal size={44} />
                <div>
                    <span className="rk-footword" aria-hidden="true">
                        YOKA STORE
                    </span>
                    <p className="rk-footline">{texts.footline}</p>
                </div>
            </div>

            <nav className="rk-footlinks" aria-label="صفحات المتجر">
                {LINKS.map((l) =>
                    here(l.to) ? (
                        <span key={l.to} className="rk-foothere" aria-current="page">
                            {l.label}
                        </span>
                    ) : (
                        <Link key={l.to} to={l.to}>
                            {l.label}
                        </Link>
                    )
                )}
            </nav>

            <div className="rk-footshop">
                <Link to="/shop">كل المنتجات</Link>
                <Link to="/cart">السلة</Link>
                <Link to="/wishlist">المفضلة</Link>
            </div>

            {social.length > 0 && (
                <div className="rk-footsocial">
                    {social.map((s, i) => (
                        <a key={i} href={s.u} target="_blank" rel="noopener noreferrer">
                            {s.t}
                        </a>
                    ))}
                </div>
            )}

            <p className="rk-footdemo">واجهة تجريبية · مفيش دفع ولا أوردر حقيقي · الأسعار بالجنيه المصري</p>
        </footer>
    );
}
