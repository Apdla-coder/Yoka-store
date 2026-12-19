/* مستشار YOKA: the matching behind the three-question consultation.
   Pure data and a pure function, no network and no key: the answers are
   matched against the seven products already in the catalogue, and every
   sentence in the result is assembled from what she actually answered. */

export type Skin = 'dry' | 'oily' | 'mixed' | 'sensitive';
export type Goal = 'hydrate' | 'brighten' | 'makeup' | 'gift';
export type Budget = 'low' | 'mid' | 'any';

export const SKINS: { id: Skin; label: string; hint: string }[] = [
    { id: 'dry', label: 'جافة', hint: 'شدّ خفيف وقشور صغيرة' },
    { id: 'oily', label: 'دهنية', hint: 'لمعة في الوسط ومسامات واضحة' },
    { id: 'mixed', label: 'مختلطة', hint: 'دهنية في الوسط وجافة في الأطراف' },
    { id: 'sensitive', label: 'حساسة', hint: 'بتحمرّ بسرعة من منتجات كتير' },
];

export const GOALS: { id: Goal; label: string; hint: string }[] = [
    { id: 'hydrate', label: 'ترطيب', hint: 'جفاف وشدّ' },
    { id: 'brighten', label: 'تفتيح وتوحيد اللون', hint: 'بقع وبهتان' },
    { id: 'makeup', label: 'مكياج يومي', hint: 'لون سريع قبل الخروج' },
    { id: 'gift', label: 'هدية', hint: 'لحد تاني' },
];

export const BUDGETS: { id: Budget; label: string; hint: string; max: number }[] = [
    { id: 'low', label: 'أقل من 200 ج.م', hint: '', max: 199 },
    { id: 'mid', label: 'من 200 لـ 300 ج.م', hint: '', max: 300 },
    { id: 'any', label: 'مش مهم', hint: '', max: Number.POSITIVE_INFINITY },
];

type Fit = {
    suits: Skin[] | 'all';
    goals: Goal[];
    why: Partial<Record<Goal, string>>;
    skinLine?: Partial<Record<Skin, string>>;
    skinDefault?: string;
};

/* What each product is actually for, taken from its own copy. A product only
   answers a question it can honestly answer: the cream is not offered to oily
   skin and the serum is not offered to sensitive skin. */
const FIT: Record<string, Fit> = {
    cream: {
        suits: ['dry', 'mixed', 'sensitive'],
        goals: ['hydrate'],
        why: { hydrate: 'كريم ليلي غني بيقفل الترطيب قبل النوم بدل ما يتبخر مع التكييف' },
        skinLine: {
            dry: 'وبشرتك الجافة هي اللي بتحتاجه أكتر.',
            mixed: 'وبيناسب المختلطة من غير ما يثقّل.',
            sensitive: 'وتركيبته هادية على البشرة الحساسة.',
        },
    },
    serum: {
        suits: ['dry', 'oily', 'mixed'],
        goals: ['brighten'],
        why: { brighten: 'فيتامين سي بيوحّد اللون وبيقلل البقع مع الاستخدام المنتظم' },
        skinLine: {
            oily: 'وقوامه خفيف مش بيلمّع البشرة الدهنية.',
            dry: 'وبيرجّع الإشراق للبشرة الجافة.',
            mixed: 'وبيناسب المختلطة لأن قوامه خفيف.',
        },
    },
    blush: {
        suits: 'all',
        goals: ['makeup'],
        why: { makeup: 'بودرة ناعمة بتدّي لون طبيعي وبتفضل ثابتة طول اليوم' },
        skinLine: { sensitive: 'وناعمة على البشرة الحساسة.' },
        skinDefault: 'وبتناسب بشرتك {skin}.',
    },
    lipstick: {
        suits: 'all',
        goals: ['makeup', 'gift'],
        why: {
            makeup: 'لون غامق من أول مرة ومن غير ما ينشف الشفايف',
            gift: 'هدية صغيرة بس بتفرق، وبتناسب كل الأذواق',
        },
        skinDefault: 'ونوع البشرة مش فارق هنا.',
    },
    perfume: {
        suits: 'all',
        goals: ['gift'],
        why: { gift: 'ورد خفيف بلمسة خشبية، هدية آمنة لأي حد' },
        skinDefault: 'ونوع البشرة مش فارق هنا.',
    },
    balm: {
        suits: 'all',
        goals: ['hydrate', 'gift'],
        why: {
            hydrate: 'بلسان مرطب بيشيل الجفاف من أول استخدام ويفضل في الجيب',
            gift: 'هدية بسيطة تنفع في أي وقت',
        },
        skinLine: { dry: 'وبشرتك الجافة محتاجة حاجة في الجيب دايماً.' },
        skinDefault: 'وبيناسب بشرتك {skin}.',
    },
    brush: {
        suits: 'all',
        goals: ['makeup', 'gift'],
        why: {
            makeup: 'شعيرات ناعمة بتوزع البودرة من غير خطوط',
            gift: 'هدية عملية لأي حد بيحب المكياج',
        },
        skinLine: { sensitive: 'وناعمة على البشرة الحساسة.' },
        skinDefault: 'وبتناسب بشرتك {skin}.',
    },
};

/* When more products answer the same question than fit on the screen, the one
   that answers it most directly comes first. */
const PRIORITY: Record<Goal, string[]> = {
    hydrate: ['cream', 'balm'],
    brighten: ['serum'],
    makeup: ['brush', 'blush', 'lipstick'],
    gift: ['perfume', 'lipstick', 'balm', 'brush'],
};

export type Pick = { id: string; why: string };
export type ConsultResult = { picks: Pick[]; outside: { id: string; price: number } | null };

const label = (skin: Skin) => SKINS.find((s) => s.id === skin)?.label ?? '';

function sentence(id: string, skin: Skin, goal: Goal, budget: Budget): string {
    const fit = FIT[id];
    const why = fit.why[goal] ?? '';
    const skinLine = fit.skinLine?.[skin] ?? (fit.skinDefault ? fit.skinDefault.replace('{skin}', label(skin)) : '');
    const budgetLine =
        budget === 'low' ? 'وسعره أقل من 200 ج.م.' : budget === 'mid' ? 'وسعره جوه الميزانية اللي حددتيها.' : '';
    return [why, skinLine, budgetLine]
        .map((x) => (x || '').trim())
        .filter(Boolean)
        .map((x) => x.replace(/\.$/, '') + '.')
        .join(' ');
}

export function consult(skin: Skin, goal: Goal, budget: Budget, prices: Record<string, number>): ConsultResult {
    const max = BUDGETS.find((b) => b.id === budget)?.max ?? Number.POSITIVE_INFINITY;
    const fits = (id: string) => {
        const fit = FIT[id];
        if (!fit) return false;
        const skinOk = fit.suits === 'all' || fit.suits.includes(skin);
        return skinOk && fit.goals.includes(goal);
    };

    const order = (a: string, b: string) => PRIORITY[goal].indexOf(a) - PRIORITY[goal].indexOf(b);
    const inside = Object.keys(FIT)
        .filter((id) => fits(id) && (prices[id] ?? 0) <= max)
        .sort(order)
        .slice(0, 3)
        .map((id) => ({ id, why: sentence(id, skin, goal, budget) }));

    // nothing inside the budget: name the nearest honest option for the message,
    // never as a card with a buy button
    const over = Object.keys(FIT)
        .filter((id) => fits(id) && (prices[id] ?? 0) > max)
        .sort((a, b) => (prices[a] ?? 0) - (prices[b] ?? 0));
    const outside = inside.length === 0 && over.length > 0 ? { id: over[0], price: prices[over[0]] ?? 0 } : null;

    return { picks: inside, outside };
}

/* ---------- the chat: reading the concern out of what she typed ---------- */

export type Concern = 'dry' | 'acne' | 'pigment' | 'dark' | 'oily' | 'sensitive' | 'aging' | 'hydrate' | 'brighten' | 'makeup' | 'gift';

export const CONCERN_LABEL: Record<Concern, string> = {
    dry: 'الجفاف',
    acne: 'الحبوب',
    pigment: 'التصبغات',
    dark: 'الهالات',
    oily: 'البشرة الدهنية',
    sensitive: 'الحساسية',
    aging: 'الخطوط',
    hydrate: 'الترطيب',
    brighten: 'التفتيح',
    makeup: 'المكياج',
    gift: 'الهدايا',
};

/* Arabic written the way people actually type it: hamza forms, taa marbuta and
   alef maqsura all collapse, so one keyword catches the common spellings. */
export function normalise(s: string): string {
    return s
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/\s+/g, ' ')
        .trim();
}

const KEYWORDS: [Concern, string[]][] = [
    ['dark', ['هالات', 'هاله', 'سواد تحت', 'تحت العين', 'تحت عيني', 'دوائر سودا', 'عيون سودا']],
    ['pigment', ['تصبغ', 'بقع', 'بقعه', 'اسمرار', 'كلف', 'سواد', 'نمش', 'لون غامق']],
    ['acne', ['حبوب', 'حبه', 'بثور', 'بثره', 'رؤوس سودا', 'مسام مسدوده', 'حبه صغيره']],
    ['dry', ['جفاف', 'جاف', 'ناشف', 'نشفه', 'بتقشر', 'تقشير', 'قشور', 'مشدوده', 'بتشد']],
    ['oily', ['دهنيه', 'دهني', 'دهون', 'لمعه', 'بتلمع', 'زيتيه', 'مسام واسعه']],
    ['sensitive', ['حساسيه', 'حساسه', 'حمرا', 'احمرار', 'بتحمر', 'تهيج', 'حرقان']],
    ['aging', ['تجاعيد', 'خطوط', 'ترهل', 'خط رفيع']],
    ['brighten', ['تفتيح', 'تفتح', 'فتح لون', 'اشراف', 'اشراق', 'بياض', 'تبييض', 'توحيد اللون']],
    ['hydrate', ['ترطيب', 'مرطب', 'برطب', 'رطوبه']],
    ['makeup', ['مكياج', 'ميك اب', 'ميكاب', 'روج', 'بلاشر', 'احمر شفاه']],
    ['gift', ['هديه', 'هدايا', 'اجيب لحد', 'عشان اهدي']],
];

export function detect(text: string): Concern[] {
    const t = normalise(text);
    const hits: { c: Concern; at: number }[] = [];
    for (const [c, words] of KEYWORDS) {
        let at = -1;
        for (const w of words) {
            const i = t.indexOf(normalise(w));
            if (i >= 0 && (at < 0 || i < at)) at = i;
        }
        if (at >= 0 && !hits.some((h) => h.c === c)) hits.push({ c, at });
    }
    return hits.sort((a, b) => a.at - b.at).map((h) => h.c);
}

const LEAD: Record<Concern, string> = {
    dry: 'الجفاف بيرجّع البشرة مشدودة وباهتة، ودي الحاجات اللي بتقفله:',
    acne: 'الحبوب النشطة محتاجة دكتور جلدية مش منتج تجميل. اللي أقدر أساعدك بيه الآثار والجفاف اللي بييجي معاها:',
    pigment: 'التصبغات بتحتاج حاجة بتشتغل على اللون كل يوم، والترطيب بيخلي النتيجة أسرع:',
    dark: 'الهالات السودة غالباً نوم قليل وشمس، والسيروم بيساعد في إشراق المنطقة حوالين العين:',
    oily: 'البشرة الدهنية محتاجة ترطيب خفيف، مش منع الترطيب:',
    sensitive: 'البشرة الحساسة أحسن حاجة ليها أقل عدد منتجات وأبسطها:',
    aging: 'الخطوط الرفيعة بتحتاج ترطيب وسيروم بانتظام:',
    hydrate: 'الترطيب أول حاجة، ودي اللي بتعمله:',
    brighten: 'التفتيح محتاج وقت وحاجة تتستخدم كل يوم:',
    makeup: 'للمكياج اليومي السريع:',
    gift: 'هدايا آمنة من الكتالوج:',
};

const WHY: Record<Concern, Record<string, string>> = {
    dry: {
        cream: 'كريم ليلي غني بيقفل الترطيب قبل النوم بدل ما يتبخر مع التكييف.',
        balm: 'بلسان مرطب بيشيل الجفاف من أول استخدام ويفضل في الجيب.',
    },
    acne: {
        serum: 'فيتامين سي بيشتغل على الآثار البنية اللي بتفضل بعد الحبة.',
        balm: 'بيشيل الجفاف اللي بتسببه أدوية الحبوب.',
    },
    pigment: {
        serum: 'فيتامين سي بيوحّد اللون وبيقلل البقع مع الاستخدام المنتظم.',
        cream: 'الترطيب بالليل بيخلي البقع تفتح أسرع.',
    },
    dark: {
        serum: 'فيتامين سي بيفتح المنطقة حوالين العين مع الوقت.',
        cream: 'الترطيب قبل النوم بيقلل الشد اللي بيبان خط تحت العين.',
    },
    oily: {
        serum: 'قوامه خفيف ومش بيلمّع البشرة.',
        brush: 'الفرشاة الناعمة بتوزع البودرة من غير ما تحتك البشرة.',
    },
    sensitive: {
        cream: 'تركيبته هادية على البشرة الحساسة.',
        balm: 'من غير عطور ولا كحول، وبيشيل الجفاف.',
    },
    aging: {
        cream: 'الترطيب بالليل بيقلل الخطوط الرفيعة اللي بتبان من الجفاف.',
        serum: 'فيتامين سي بيشتغل على الإشراق وتوحيد اللون.',
    },
    hydrate: {
        cream: 'كريم ليلي غني بيقفل الترطيب قبل النوم.',
        balm: 'بلسان مرطب بيشيل الجفاف من أول استخدام.',
    },
    brighten: {
        serum: 'فيتامين سي بيوحّد اللون وبيقلل البقع.',
        cream: 'الترطيب اليومي بيخلي البشرة تبان أصفى.',
    },
    makeup: {
        brush: 'شعيرات ناعمة بتوزع البودرة من غير خطوط.',
        blush: 'بودرة ناعمة بتدّي لون طبيعي وتفضل ثابتة.',
        lipstick: 'لون غامق من أول مرة ومن غير ما ينشف الشفايف.',
    },
    gift: {
        perfume: 'ورد خفيف بلمسة خشبية، هدية آمنة لأي حد.',
        lipstick: 'هدية صغيرة بس بتفرق، وبتناسب كل الأذوق.',
        balm: 'هدية بسيطة تنفع في أي وقت.',
    },
};

const ORDER: Record<Concern, string[]> = {
    dry: ['cream', 'balm'],
    acne: ['serum', 'balm'],
    pigment: ['serum', 'cream'],
    dark: ['serum', 'cream'],
    oily: ['serum', 'brush'],
    sensitive: ['cream', 'balm'],
    aging: ['cream', 'serum'],
    hydrate: ['cream', 'balm'],
    brighten: ['serum', 'cream'],
    makeup: ['brush', 'blush', 'lipstick'],
    gift: ['perfume', 'lipstick', 'balm'],
};

export type ChatReply = { lead: string; picks: Pick[]; ask?: boolean };

export function replyTo(found: Concern[]): ChatReply {
    if (found.length === 0) {
        return {
            lead: 'مش فاهمة قصدك بالظبط. اكتبيلي أكتر: عندك جفاف، حبوب، تصبغات، هالات، حساسية، ولا البشرة دهنية؟',
            picks: [],
            ask: true,
        };
    }
    const primary = found[0];
    const rest = found.slice(1);
    const lead =
        rest.length > 0
            ? `${CONCERN_LABEL[primary]} و${rest.map((c) => CONCERN_LABEL[c]).join(' و')} مع بعض. ${LEAD[primary]}`
            : LEAD[primary];
    const picks = ORDER[primary]
        .map((id) => ({ id, why: WHY[primary][id] }))
        .filter((p) => Boolean(p.why))
        .slice(0, 3);
    return { lead, picks };
}
