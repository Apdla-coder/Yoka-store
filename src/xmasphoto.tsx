import React from 'react';
import pine from './photos/xmas-pine.webp';

/* صور حقيقية لثيم الشتاء. المصدر Unsplash وترخيصه Unsplash License:
   استخدام تجاري مجاني، وتعديل مسموح، ومش مطلوب ذكر. الصور اتقصّت
   واتظبط لونها على ضوء المتجر، والقص بالشفافية من الخلفية الغامقة. */

export function HeroPine() {
    return (
        <div className="rk-xmas-hero" aria-hidden="true">
            <img className="rk-xmas-pine" src={pine} alt="" decoding="async" width={440} height={379} />
        </div>
    );
}
