/* The local seed. This is the only file that holds product literals.
   Everything else reads through the catalogue API in ./index.ts. */

import { type Product } from './schema';

import renderCream from '../photos/render-cream.webp';
import renderSerum from '../photos/render-serum.webp';
import renderBlush from '../photos/render-blush.webp';
import renderLipstick from '../photos/render-lipstick.webp';
import renderPerfume from '../photos/render-perfume.webp';
import renderBalm from '../photos/render-balm.webp';
import renderBrush from '../photos/render-brush.webp';

import creamPhoto from '../photos/cream.jpg';
import serumPhoto from '../photos/serum.jpg';
import blushPhoto from '../photos/blush.jpg';
import lipstickPhoto from '../photos/lipstick.jpg';
import perfumePhoto from '../photos/perfume.jpg';
import balmPhoto from '../photos/balm.jpg';
import brushPhoto from '../photos/brush.jpg';

export const categories = [
    { id: 'makeup', slug: 'makeup', label: 'مكياج', order: 1 },
    { id: 'skincare', slug: 'skincare', label: 'سكين كير', order: 2 },
    { id: 'perfume', slug: 'perfume', label: 'عطور', order: 3 },
];

export const products: Product[] = [
    {
        id: 'cream',
        tagline: 'بيشتغل وانت نايم',
        slug: 'cream',
        name: 'كريم مرطب ليلي',
        short: 'كريم سميك شوية، بيتحط قبل النوم وبيصحّي على بشرة ناعمة.',
        description:
            'مرطب ليلي غني بيتحط كآخر خطوة في الروتين بالليل. مناسب للبشرة الجافة، وبيتقفل على الترطيب بدل ما يتبخر مع التكييف.',
        category: 'skincare',
        price: 275,
        compareAt: null,
        currency: 'EGP',
        images: [
            { url: renderCream, alt: 'أنبوب كريم مرطب بلون كريمي على ستاند', role: 'render' },
            { url: creamPhoto, alt: 'كريم مرطب على قماش كتان', role: 'photo' },
        ],
        colorway: { field: '#B8436A', fieldDeep: '#6E1636', ink: '#DB8FA8', glow: '#FF7FA6', word: 'ترطيب' },
        variantLabel: 'الحجم',
        variants: [{ id: '50-ml', label: '50 مل', stock: 24 }],
        available: true,
        stock: 24,
        featured: true,
        order: 1,
        badge: null,
        facts: [
            { label: 'الحجم', value: '50 مل' },
            { label: 'نوع البشرة', value: 'الجافة والعادية' },
            { label: 'طريقة الاستخدام', value: 'مرة واحدة قبل النوم' },
            { label: 'الملمس', value: 'كريمي غني' },
        ],
    },
    {
        id: 'serum',
        tagline: 'إشراق يبان',
        slug: 'serum',
        name: 'سيروم فيتامين سي',
        short: 'قطرة واحدة الصبح بتفرق في لون البشرة مع الوقت.',
        description:
            'سيروم خفيف بيتشرب في الجلد بسرعة ومن غير ما يسيب لزوجة. بيتحط على بشرة نضيفة قبل المرطب، وبعديه واقي شمس لو هتخرج. مناسب للاستخدام اليومي الصبح.',
        category: 'skincare',
        price: 320,
        compareAt: 400,
        currency: 'EGP',
        images: [
            { url: renderSerum, alt: 'زجاجة سيروم بغطاء نحاسي على ستاند', role: 'render' },
            { url: serumPhoto, alt: 'سيروم فيتامين سي زجاج مصنفر', role: 'photo' },
        ],
        colorway: { field: '#B8791F', fieldDeep: '#5E3A05', ink: '#E0A961', glow: '#FFC46B', word: 'إشراق' },
        variantLabel: 'الحجم',
        variants: [{ id: '30-ml', label: '30 مل', stock: 18 }],
        available: true,
        stock: 18,
        featured: true,
        order: 2,
        badge: 'الأكثر مبيعاً',
        facts: [
            { label: 'الحجم', value: '30 مل' },
            { label: 'نوع البشرة', value: 'لكل أنواع البشرة' },
            { label: 'طريقة الاستخدام', value: 'من 3 لـ 4 قطرات صبحاً' },
            { label: 'الملمس', value: 'خفيف وسريع الامتصاص' },
        ],
    },
    {
        id: 'blush',
        tagline: 'لون طبيعي',
        slug: 'blush',
        name: 'بلاشر بودرة',
        short: 'بودرة ناعمة بتتوزع بسهولة وبتفضل ثابتة طول اليوم.',
        description:
            'لون واحد كفاية لخدود طبيعية من غير تكتل. بيتحط بفرشاة ناعمة بحركة خفيفة على الخد، وبيتكرر لو حبيت اللون يبان أكتر.',
        category: 'makeup',
        price: 240,
        compareAt: null,
        currency: 'EGP',
        images: [
            { url: renderBlush, alt: 'علبة بلاشر بودرة وردي على ستاند', role: 'render' },
            { url: blushPhoto, alt: 'بلاشر بودرة مفتوح بلون وردي دافي', role: 'photo' },
        ],
        colorway: { field: '#8B9A1E', fieldDeep: '#3F4708', ink: '#B6C657', glow: '#DCEF6A', word: 'نضارة' },
        variantLabel: 'الدرجة',
        variants: [
            { id: 'rose', label: 'ورد فاتح', stock: 9 },
            { id: 'peach', label: 'خوخي', stock: 14 },
            { id: 'terra', label: 'تيراكوتا', stock: 6 },
        ],
        available: true,
        stock: 29,
        featured: true,
        order: 3,
        badge: null,
        facts: [
            { label: 'الوزن', value: '8 جرام' },
            { label: 'الفينيش', value: 'مطفي' },
            { label: 'الثبات', value: 'من 6 لـ 8 ساعات' },
            { label: 'طريقة الاستخدام', value: 'فرشاة ناعمة على الخد' },
        ],
    },
    {
        id: 'lipstick',
        tagline: 'من أول مرة',
        slug: 'lipstick',
        name: 'أحمر شفاه مطفي',
        short: 'لون غامق من أول مرة، ومن غير ما ينشف الشفايف.',
        description:
            'قوام كريمي بيتفرد بسهولة وبيفضل مطفي من غير تشقق. بيتحط على شفايف مرطبة، وبيثبت أكتر لو سبته دقيقة قبل ما تحط الطبقة التانية.',
        category: 'makeup',
        price: 190,
        compareAt: 240,
        currency: 'EGP',
        images: [
            { url: renderLipstick, alt: 'أحمر شفاه ماروني على ستاند', role: 'render' },
            { url: lipstickPhoto, alt: 'أحمر شفاه ماروني مطفي', role: 'photo' },
        ],
        colorway: { field: '#B03E1C', fieldDeep: '#561505', ink: '#D4805F', glow: '#FF7B4E', word: 'توهّج' },
        variantLabel: 'الدرجة',
        variants: [
            { id: 'plum', label: 'بلوم', stock: 11 },
            { id: 'maroon', label: 'مارون', stock: 7 },
            { id: 'nude', label: 'نود', stock: 15 },
        ],
        available: true,
        stock: 33,
        featured: true,
        order: 4,
        badge: null,
        facts: [
            { label: 'الوزن', value: '3.5 جرام' },
            { label: 'الفينيش', value: 'مطفي' },
            { label: 'الثبات', value: 'من 4 لـ 6 ساعات' },
            { label: 'طريقة الاستخدام', value: 'طبقة خفيفة وبعدها زيادة' },
        ],
    },
    {
        id: 'perfume',
        tagline: 'خفيف للنهار',
        slug: 'perfume',
        name: 'عطر ورد',
        short: 'ورد خفيف مع لمسة خشبية، مناسب للنهار.',
        description:
            'عطر بيبدأ وردي وبعد شوية بيهدى لمسة خشبية دافية. بيتحط على أماكن النبض وبيفضل من 5 لـ 6 ساعات.',
        category: 'perfume',
        price: 480,
        compareAt: 600,
        currency: 'EGP',
        images: [
            { url: renderPerfume, alt: 'زجاجة عطر وردية على ستاند', role: 'render' },
            { url: perfumePhoto, alt: 'زجاجة عطر وردية شفافة', role: 'photo' },
        ],
        colorway: { field: '#1E5CBE', fieldDeep: '#08245C', ink: '#6C9DE6', glow: '#7FB0FF', word: 'انتعاش' },
        variantLabel: 'الحجم',
        variants: [
            { id: '50-ml', label: '50 مل', stock: 8 },
            { id: '100-ml', label: '100 مل', stock: 4 },
        ],
        available: true,
        stock: 12,
        featured: true,
        order: 5,
        badge: null,
        facts: [
            { label: 'الحجم', value: '50 مل' },
            { label: 'العائلة', value: 'وردي خشبي' },
            { label: 'الثبات', value: 'من 5 لـ 6 ساعات' },
        ],
    },
    {
        id: 'balm',
        tagline: 'في الجيب دايماً',
        slug: 'balm',
        name: 'بلسان مرطب',
        short: 'في الجيب طول اليوم، وبيشيل الجفاف من أول استخدام.',
        description:
            'بلسم شفايف بسيط بيتحط في أي وقت، وبيستخدم كقاعدة قبل أحمر الشفاه المطفي عشان ميشققش.',
        category: 'skincare',
        price: 120,
        compareAt: null,
        currency: 'EGP',
        images: [
            { url: renderBalm, alt: 'بلسم شفايف بلون وردي في علبة صغيرة', role: 'render' },
            { url: balmPhoto, alt: 'علبة بلسم شفايف شفافة', role: 'photo' },
        ],
        colorway: { field: '#7C4A63', fieldDeep: '#2E1622', ink: '#C99BB2', glow: '#E3B9CC', word: 'نعومة' },
        variantLabel: 'الحجم',
        variants: [{ id: '15-g', label: '15 جرام', stock: 40 }],
        available: true,
        stock: 40,
        featured: false,
        order: 6,
        badge: 'جديد',
        facts: [
            { label: 'الوزن', value: '15 جرام' },
            { label: 'الاستخدام', value: 'كل ما الشفايف تحتاج' },
            { label: 'الفينيش', value: 'لمعة خفيفة' },
        ],
    },
    {
        id: 'brush',
        tagline: 'توزيع من غير خطوط',
        slug: 'brush',
        name: 'فرشاة بلاشر',
        short: 'شعيرات ناعمة بتوزع البودرة من غير خطوط.',
        description:
            'شعيرات صناعية ناعمة بتشيل كمية مناسبة من البودرة وبتفردها بالتساوي. بتتغسل بمية فاترة وشامبو لطيف وتتسيب تنشف ممدودة.',
        category: 'makeup',
        price: 210,
        compareAt: 260,
        currency: 'EGP',
        images: [
            { url: renderBrush, alt: 'فرشاة مكياج بمقبض وردي على ستاند', role: 'render' },
            { url: brushPhoto, alt: 'فرشاة مكياج بشعيرات ناعمة', role: 'photo' },
        ],
        colorway: { field: '#6B4A2E', fieldDeep: '#2A1B10', ink: '#C7A276', glow: '#E4C39C', word: 'دقة' },
        variantLabel: 'القطعة',
        variants: [{ id: 'one', label: 'قطعة واحدة', stock: 21 }],
        available: true,
        stock: 21,
        featured: false,
        order: 7,
        badge: null,
        facts: [
            { label: 'الشعيرات', value: 'صناعية ناعمة' },
            { label: 'الاستخدام', value: 'بلاشر وبودرة' },
            { label: 'التنظيف', value: 'مرة كل أسبوع' },
        ],
    },
];
