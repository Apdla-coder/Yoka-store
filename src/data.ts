import serumPhoto from './photos/serum.jpg';
import blushPhoto from './photos/blush.jpg';
import lipstickPhoto from './photos/lipstick.jpg';
import creamPhoto from './photos/cream.jpg';
import balmPhoto from './photos/balm.jpg';
import brushPhoto from './photos/brush.jpg';
import perfumePhoto from './photos/perfume.jpg';
import renderSerum from './photos/render-serum.webp';
import renderBlush from './photos/render-blush.webp';
import renderLipstick from './photos/render-lipstick.webp';
import renderCream from './photos/render-cream.webp';
import renderBalm from './photos/render-balm.webp';
import renderBrush from './photos/render-brush.webp';
import renderPerfume from './photos/render-perfume.webp';

export type Cat = 'makeup' | 'skincare' | 'perfume';

export type Product = {
    id: string;
    name: string;
    cat: Cat;
    price: number;
    photo: string;
    render: string;
    alt: string;
    size: string;
    badge?: string;
    best?: boolean;
    was?: number;
    variantLabel?: string;
    variants?: string[];
    short: string;
    long: string;
    facts: { label: string; value: string }[];
};

export const CATS: { id: 'all' | Cat; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'makeup', label: 'مكياج' },
    { id: 'skincare', label: 'سكين كير' },
    { id: 'perfume', label: 'عطور' },
];

export const CAT_LABEL: Record<Cat, string> = {
    makeup: 'مكياج',
    skincare: 'سكين كير',
    perfume: 'عطور',
};

export const PRODUCTS: Product[] = [
    {
        id: 'serum',
        name: 'سيروم فيتامين سي',
        cat: 'skincare',
        price: 320,
        was: 400,
        photo: serumPhoto,
        render: renderSerum,
        alt: 'زجاجة سيروم زجاج مصنفر بغطاء نحاسي وردي',
        size: '30 مل',
        badge: 'الأكثر مبيعاً',
        best: true,
        short: 'قطرة واحدة الصبح بتفرق في لون البشرة مع الوقت.',
        long: 'سيروم خفيف بيتشرب في الجلد بسرعة ومن غير ما يسيب لزوجة. بيتحط على بشرة نضيفة قبل المرطب، وبعديه واقي شمس لو هتخرج. مناسب للاستخدام اليومي الصبح.',
        facts: [
            { label: 'الحجم', value: '30 مل' },
            { label: 'نوع البشرة', value: 'لكل أنواع البشرة' },
            { label: 'طريقة الاستخدام', value: 'من 3 لـ 4 قطرات صبحاً' },
            { label: 'الملمس', value: 'خفيف وسريع الامتصاص' },
        ],
    },
    {
        id: 'blush',
        name: 'بلاشر بودرة',
        cat: 'makeup',
        price: 240,
        photo: blushPhoto,
        render: renderBlush,
        alt: 'علبة بلاشر بودرة مفتوحة بلون وردي دافي',
        size: '8 جرام',
        best: true,
        variantLabel: 'الدرجة',
        variants: ['ورد فاتح', 'خوخي', 'تيراكوتا'],
        short: 'بودرة ناعمة بتتوزع بسهولة وبتفضل ثابتة طول اليوم.',
        long: 'لون واحد كفاية لخدود طبيعية من غير تكتل. بيتحط بفرشاة ناعمة بحركة خفيفة على الخد، وبيتكرر لو حبيت اللون يبان أكتر.',
        facts: [
            { label: 'الوزن', value: '8 جرام' },
            { label: 'الفينيش', value: 'مطفي' },
            { label: 'الثبات', value: 'من 6 لـ 8 ساعات' },
            { label: 'طريقة الاستخدام', value: 'فرشاة ناعمة على الخد' },
        ],
    },
    {
        id: 'lipstick',
        name: 'أحمر شفاه مطفي',
        cat: 'makeup',
        price: 190,
        was: 240,
        photo: lipstickPhoto,
        render: renderLipstick,
        alt: 'أحمر شفاه بلون ماروني مطفي في علبة بنفسجية',
        size: '3.5 جرام',
        variantLabel: 'الدرجة',
        variants: ['بلوم', 'مارون', 'نود'],
        short: 'لون غامق من أول مرة، ومن غير ما ينشف الشفايف.',
        long: 'قوام كريمي بيتفرد بسهولة وبيفضل مطفي من غير تشقق. بيتحط على شفايف مرطبة، وبيثبت أكتر لو سبته دقيقة قبل ما تحط الطبقة التانية.',
        facts: [
            { label: 'الوزن', value: '3.5 جرام' },
            { label: 'الفينيش', value: 'مطفي' },
            { label: 'الثبات', value: 'من 4 لـ 6 ساعات' },
            { label: 'طريقة الاستخدام', value: 'طبقة خفيفة وبعدها زيادة' },
        ],
    },
    {
        id: 'cream',
        name: 'كريم مرطب ليلي',
        cat: 'skincare',
        price: 275,
        photo: creamPhoto,
        render: renderCream,
        alt: 'أنبوب كريم مرطب بلون كريمي على قماش كتان',
        size: '50 مل',
        best: true,
        short: 'كريم سميك شوية، بيتحط قبل النوم وبيصحّي على بشرة ناعمة.',
        long: 'مرطب ليلي غني بيتحط كآخر خطوة في الروتين بالليل. مناسب للبشرة الجافة، وبيتقفل على الترطيب بدل ما يتبخر مع التكييف.',
        facts: [
            { label: 'الحجم', value: '50 مل' },
            { label: 'نوع البشرة', value: 'الجافة والعادية' },
            { label: 'طريقة الاستخدام', value: 'مرة واحدة قبل النوم' },
            { label: 'الملمس', value: 'كريمي غني' },
        ],
    },
    {
        id: 'balm',
        name: 'بلسان مرطب',
        cat: 'skincare',
        price: 120,
        photo: balmPhoto,
        render: renderBalm,
        alt: 'علبة صغيرة شفافة فيها بلسم شفايف بلون وردي',
        size: '15 جرام',
        badge: 'جديد',
        short: 'في الجيب طول اليوم، وبيشيل الجفاف من أول استخدام.',
        long: 'بلسم شفايف بسيط بيتحط في أي وقت، وبيستخدم كقاعدة قبل أحمر الشفاه المطفي عشان ميشققش.',
        facts: [
            { label: 'الوزن', value: '15 جرام' },
            { label: 'الاستخدام', value: 'كل ما الشفايف تحتاج' },
            { label: 'الفينيش', value: 'لمعة خفيفة' },
        ],
    },
    {
        id: 'brush',
        name: 'فرشاة بلاشر',
        cat: 'makeup',
        price: 210,
        was: 260,
        photo: brushPhoto,
        render: renderBrush,
        alt: 'فرشاة مكياج بشعيرات ناعمة ومقبض وردي',
        size: 'قطعة واحدة',
        short: 'شعيرات ناعمة بتوزع البودرة من غير خطوط.',
        long: 'شعيرات صناعية ناعمة بتشيل كمية مناسبة من البودرة وبتفردها بالتساوي. بتتغسل بمية فاترة وشامبو لطيف وتتسيب تنشف ممدودة.',
        facts: [
            { label: 'الشعيرات', value: 'صناعية ناعمة' },
            { label: 'الاستخدام', value: 'بلاشر وبودرة' },
            { label: 'التنظيف', value: 'مرة كل أسبوع' },
        ],
    },
    {
        id: 'perfume',
        name: 'عطر ورد',
        cat: 'perfume',
        price: 480,
        was: 600,
        photo: perfumePhoto,
        render: renderPerfume,
        alt: 'زجاجة عطر وردية شفافة بغطاء دائري',
        size: '50 مل',
        short: 'ورد خفيف مع لمسة خشبية، مناسب للنهار.',
        long: 'عطر بيبدأ وردي وبعد شوية بيهدى لمسة خشبية دافية. بيتحط على أماكن النبض وبيفضل من 5 لـ 6 ساعات.',
        facts: [
            { label: 'الحجم', value: '50 مل' },
            { label: 'العائلة', value: 'وردي خشبي' },
            { label: 'الثبات', value: 'من 5 لـ 6 ساعات' },
        ],
    },
];

export const SHIPPING = 45;
export const FREE_OVER = 600;

export function money(n: number) {
    return n.toLocaleString('en-US');
}
