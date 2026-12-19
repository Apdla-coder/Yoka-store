import React from 'react';

/* كاركترز الشتا: رسومات متجهة بتقعد على حروف العنوان نفسه.
   مش مسطحة: تدرّجات وظل وضوء من ناحية المنتج، ولمسة دهبي وأحمر دافي.
   مفيش صور جديدة ولا مكتبات، وكلها absolute فمش بتزحّز حاجة. */

function Defs() {
    return (
        <defs>
            <linearGradient id="xk-red" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#CE4048" />
                <stop offset="0.55" stopColor="#A82730" />
                <stop offset="1" stopColor="#7C1820" />
            </linearGradient>
            <linearGradient id="xk-red2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#B9303A" />
                <stop offset="1" stopColor="#8B1B23" />
            </linearGradient>
            <linearGradient id="xk-cream" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="0.6" stopColor="#F6ECE4" />
                <stop offset="1" stopColor="#DCC9BE" />
            </linearGradient>
            <linearGradient id="xk-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F7DCA2" />
                <stop offset="0.5" stopColor="#DFAE55" />
                <stop offset="1" stopColor="#B37F2A" />
            </linearGradient>
            <linearGradient id="xk-skin" x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0" stopColor="#F6D2B4" />
                <stop offset="1" stopColor="#D9A077" />
            </linearGradient>
            <linearGradient id="xk-boot" x1="0" y1="0" x2="0.6" y2="1">
                <stop offset="0" stopColor="#4A4050" />
                <stop offset="1" stopColor="#1A151F" />
            </linearGradient>
            <linearGradient id="xk-pine" x1="0" y1="0" x2="1" y2="0.8">
                <stop offset="0" stopColor="#3C8A61" />
                <stop offset="0.5" stopColor="#22603F" />
                <stop offset="1" stopColor="#123C29" />
            </linearGradient>
            <radialGradient id="xk-cast" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#2A0713" stopOpacity="0.55" />
                <stop offset="0.65" stopColor="#2A0713" stopOpacity="0.22" />
                <stop offset="1" stopColor="#2A0713" stopOpacity="0" />
            </radialGradient>
        </defs>
    );
}

/* بابا نويل قاعد على طرف الحرف، رجليه معلّقة قصاده */
export function SantaSeated() {
    return (
        <svg className="rk-trim-santa" viewBox="0 0 64 84" width="64" height="84" aria-hidden="true" focusable="false">
            <Defs />
            <ellipse cx="33" cy="61" rx="22" ry="6.4" fill="url(#xk-cast)" />
            {/* الرجلين */}
            <rect x="23" y="50" width="8.2" height="16" rx="3.4" fill="url(#xk-red2)" />
            <rect x="33.6" y="50" width="8.2" height="16" rx="3.4" fill="url(#xk-red2)" />
            <path d="M21.4 63.4h11.6v6a3.4 3.4 0 0 1-3.4 3.4h-4.6a3.6 3.6 0 0 1-3.6-3.6z" fill="url(#xk-boot)" />
            <path d="M32 63.4h11.6v5.8a3.6 3.6 0 0 1-3.6 3.6h-4.6a3.4 3.4 0 0 1-3.4-3.4z" fill="url(#xk-boot)" />
            <path d="M23.4 65.6h8.2" stroke="#6F6377" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
            <path d="M34 65.6h8.2" stroke="#6F6377" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
            {/* الجسم */}
            <path d="M18 29.6c0-4.8 6.4-7.8 14-7.8s14 3 14 7.8v20c0 3.4-3.2 5.2-8 5.2H26c-4.8 0-8-1.8-8-5.2z" fill="url(#xk-red)" />
            <path d="M21.6 25.6c2.6-2 6.4-3 10.4-3 3.9 0 7.4 1 9.9 2.8-2.7 1.4-6.1 2.2-9.9 2.2-3.9 0-7.4-.8-10.4-2z" fill="#fff" opacity="0.14" />
            <path d="M19.4 34.4c-1.8 3.6-1.4 8 .6 10.8" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.16" fill="none" />
            <path d="M44.4 34.6c1.6 3.4 1.2 7.6-.6 10.4" stroke="#5C0F16" strokeWidth="1.6" strokeLinecap="round" opacity="0.35" fill="none" />
            {/* الحزام */}
            <rect x="18" y="41.8" width="28" height="6.6" rx="2.2" fill="#241C29" />
            <rect x="18" y="41.8" width="28" height="1.8" rx="0.9" fill="#584A62" opacity="0.75" />
            <rect x="28.2" y="41" width="7.6" height="8" rx="1.4" fill="url(#xk-gold)" />
            <rect x="30.4" y="42.8" width="3.2" height="4.4" rx="0.7" fill="#7C1820" />
            {/* الإيدين */}
            <path d="M17.4 32.6c-2.8 2.2-3.8 5.6-3.4 9" stroke="#8B1B23" strokeWidth="5.6" strokeLinecap="round" fill="none" />
            <path d="M46.6 32.6c2.8 2.2 3.8 5.6 3.4 9" stroke="#8B1B23" strokeWidth="5.6" strokeLinecap="round" fill="none" />
            <circle cx="14" cy="43" r="3.3" fill="url(#xk-cream)" />
            <circle cx="50" cy="43" r="3.3" fill="url(#xk-cream)" />
            <circle cx="14.2" cy="43.8" r="2.2" fill="url(#xk-skin)" />
            <circle cx="49.8" cy="43.8" r="2.2" fill="url(#xk-skin)" />
            {/* اللحية */}
            <path d="M23 19.4c0 9.6 4 15.4 9 15.4s9-5.8 9-15.4c0-3-3-4.8-9-4.8s-9 1.8-9 4.8z" fill="url(#xk-cream)" />
            <path d="M26.4 31.2c1.6 1.6 3.5 2.6 5.6 2.6s4-1 5.6-2.6c-1.7 2.8-3.6 4.4-5.6 4.4s-3.9-1.6-5.6-4.4z" fill="#CBB7AC" opacity="0.5" />
            {/* الوش */}
            <circle cx="32" cy="18.6" r="9.4" fill="url(#xk-skin)" />
            <ellipse cx="26" cy="21.4" rx="2.6" ry="1.8" fill="#DE7A70" opacity="0.4" />
            <ellipse cx="38" cy="21.4" rx="2.6" ry="1.8" fill="#DE7A70" opacity="0.4" />
            <ellipse cx="28.6" cy="18.6" rx="1.7" ry="1.8" fill="#2B2028" />
            <ellipse cx="35.4" cy="18.6" rx="1.7" ry="1.8" fill="#2B2028" />
            <circle cx="29.2" cy="17.9" r="0.55" fill="#fff" opacity="0.95" />
            <circle cx="36" cy="17.9" r="0.55" fill="#fff" opacity="0.95" />
            <circle cx="32" cy="21.4" r="2.5" fill="#E3A27B" />
            <circle cx="31.4" cy="20.6" r="1" fill="#fff" opacity="0.4" />
            {/* الشنبة */}
            <path d="M27.4 23.8c1.3-1 2.9-1.5 4.6-1.5s3.3.5 4.6 1.5c-1.2 1.8-2.8 2.7-4.6 2.7s-3.4-.9-4.6-2.7z" fill="url(#xk-cream)" />
            {/* الطاقية */}
            <path d="M20.8 12.6c.2-7 5-11.2 11.8-11.2 7 0 11.8 4 14 9 1.8 4 4.8 4.8 6.8 2.6 0 3.8-2.8 5.8-6.4 5-3.6-.8-5.4-3.8-5.8-6.8-.8-3.8-4.4-5.4-8-4.8-4.6.8-7.6 3.8-7.6 7.6z" fill="url(#xk-red)" />
            <path d="M22.6 12.2c.6-4.4 3.2-7.2 6.6-8-3.8.6-6.4 3.2-7 7.4z" fill="#fff" opacity="0.22" />
            <path d="M43.4 6.4c1.6 2.8 4 4.4 6.4 4.2" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.16" fill="none" />
            <path d="M38.6 12.6c.8 2.6 2.6 4.4 4.8 4.8" stroke="#5C0F16" strokeWidth="1.6" strokeLinecap="round" opacity="0.3" fill="none" />
            <rect x="20.6" y="11.6" width="22" height="5.6" rx="2.8" fill="url(#xk-cream)" transform="rotate(-5 31.6 14.4)" />
            <path d="M23.2 13.2h17.4M22.8 15.4h17.8" stroke="#D2BFB4" strokeWidth="0.75" opacity="0.8" />
            <circle cx="54.4" cy="10.6" r="3.7" fill="url(#xk-cream)" />
            <circle cx="53" cy="9.4" r="1.2" fill="#fff" opacity="0.8" />
            <path d="M47.4 11.6c1.8-.6 3.6-.6 5.2 0" stroke="#B9303A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
    );
}

/* هدية معلّقة في طرف الكلمة بحبل دهبي */
export function GiftHanging() {
    return (
        <svg className="rk-trim-gift" viewBox="0 0 48 88" width="48" height="88" aria-hidden="true" focusable="false">
            <Defs />
            <g className="rk-trim-sway">
                <path d="M24 3.4c-5.2 2.6-7.4 6.4-7 10.4" stroke="url(#xk-gold)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M24 3.4c5.2 2.6 7.4 6.4 7 10.4" stroke="url(#xk-gold)" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
                <path d="M24 3.4v9.6" stroke="url(#xk-gold)" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="24" cy="3.4" r="2.6" fill="url(#xk-gold)" />
                <circle cx="23.2" cy="2.6" r="0.9" fill="#FFF6DF" opacity="0.85" />
                <ellipse cx="24" cy="16.6" rx="5.6" ry="2.8" fill="#2A0713" opacity="0.2" />
                {/* الكرتونة */}
                <rect x="8.6" y="27" width="30.8" height="30" rx="3" fill="url(#xk-red2)" />
                <rect x="6.4" y="24" width="35.2" height="8.6" rx="2.4" fill="url(#xk-red)" />
                <path d="M10 28.4h12.6v3.4H10z" fill="#fff" opacity="0.12" />
                <rect x="21.4" y="24" width="5.2" height="33" fill="url(#xk-gold)" />
                <rect x="6.4" y="36.4" width="35.2" height="4.4" fill="url(#xk-gold)" />
                <path d="M9.4 46.6c4.4 1.2 9.8 1.8 14.6 1.8s10.2-.6 14.6-1.8v9.8c0 1.6-1.4 2.6-3.2 2.6H12.6c-1.8 0-3.2-1-3.2-2.6z" fill="#000" opacity="0.09" />
                {/* الفيونكة */}
                <path d="M24 22.6c-2.6-4.4-6-6.4-8.6-5.2-2.8 1.4-2 5.4 1.6 6.6 2.2.8 4.6.4 7-1.4z" fill="url(#xk-gold)" />
                <path d="M24 22.6c2.6-4.4 6-6.4 8.6-5.2 2.8 1.4 2 5.4-1.6 6.6-2.2.8-4.6.4-7-1.4z" fill="url(#xk-gold)" />
                <path d="M25 22.2c1.6-2.6 3.6-3.8 5.2-3.1-1.4.6-2.6 1.6-3.4 3z" fill="#FFF1CE" opacity="0.55" />
                <circle cx="24" cy="22.8" r="2.8" fill="url(#xk-gold)" />
                <circle cx="23.2" cy="22" r="0.9" fill="#FFF6DF" opacity="0.8" />
            </g>
        </svg>
    );
}

/* شجرة صغيرة مستندة على سطر العنوان */
export function TreeLeaning() {
    return (
        <svg className="rk-trim-tree" viewBox="0 0 48 68" width="48" height="68" aria-hidden="true" focusable="false">
            <Defs />
            <ellipse cx="26" cy="63" rx="17" ry="4.2" fill="url(#xk-cast)" />
            <rect x="21.4" y="54" width="6" height="9" rx="1.6" fill="#5B3A22" />
            <rect x="21.4" y="54" width="2.4" height="9" rx="1.2" fill="#7A5233" />
            <path d="M24 8 36.4 30H11.6z" fill="url(#xk-pine)" />
            <path d="M24 18 39.6 42H8.4z" fill="url(#xk-pine)" />
            <path d="M24 29 43 55H5z" fill="url(#xk-pine)" />
            <path d="M24 8 11.6 30h5.8z" fill="#6CBE8D" opacity="0.5" />
            <path d="M24 18 8.4 42h6.2z" fill="#6CBE8D" opacity="0.45" />
            <path d="M24 29 5 55h6.6z" fill="#6CBE8D" opacity="0.4" />
            <path d="M24 8 36.4 30h-5.4z" fill="#0B2A1B" opacity="0.4" />
            <path d="M24 18 39.6 42h-6.6z" fill="#0B2A1B" opacity="0.38" />
            <path d="M24 29 43 55h-7.4z" fill="#0B2A1B" opacity="0.35" />
            <path d="M24 8 24 30" stroke="#F6FBF7" strokeWidth="0.8" opacity="0.25" />
            <path d="M17.6 30.4c1.8 1.4 4 2.2 6.4 2.2" stroke="#F3F8F4" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.5" />
            <path d="M14.6 42.6c2.4 1.6 5.6 2.6 9.4 2.6" stroke="#F3F8F4" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.45" />
            <path d="M12 55.6c2.8 1.6 6.6 2.6 12 2.6" stroke="#F3F8F4" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.38" />
            <path d="M24 1.6l1.5 3.2 3.5.4-2.6 2.4.7 3.5-3.1-1.8-3.1 1.8.7-3.5L19 5.2l3.5-.4z" fill="url(#xk-gold)" />
        </svg>
    );
}

export function HeroTrim() {
    return (
        <span className="rk-trim" aria-hidden="true">
            <SantaSeated />
            <GiftHanging />
        </span>
    );
}
