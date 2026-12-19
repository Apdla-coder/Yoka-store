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

export type Concern =
    | 'dry'
    | 'acne'
    | 'pigment'
    | 'dark'
    | 'oily'
    | 'sensitive'
    | 'aging'
    | 'hydrate'
    | 'brighten'
    | 'makeup'
    | 'gift'
    | 'dandruff'
    | 'itch'
    | 'hairloss'
    | 'hairsplit'
    | 'hairdry'
    | 'hairoily'
    | 'body'
    | 'nails'
    | 'lips'
    | 'eyes';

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
    dandruff: 'قشرة الشعر',
    itch: 'الهرش',
    hairloss: 'تساقط الشعر',
    hairsplit: 'تقصف الشعر',
    hairdry: 'جفاف الشعر',
    hairoily: 'دهنية الشعر',
    body: 'بشرة الجسم',
    nails: 'الأظافر',
    lips: 'جفاف الشفايف',
    eyes: 'انتفاخ العين',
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

/* The map covers the whole of what she might bring us, not just the seven
   products: hair, body, nails, lips and eyes are all recognised even when the
   store has nothing to sell for them. A recognised concern always gets a real
   answer; "مش فاهمة" is only for words that match nothing at all. */
const KEYWORDS: [Concern, string[]][] = [
    ['dandruff', ['قشره في شعري', 'قشره في الشعر', 'قشره في راسي', 'قشره الشعر', 'قشور في شعري', 'قشور في الشعر', 'قشره الراس', 'قشره']],
    ['hairloss', ['تساقط', 'بيتساقط', 'بيقع', 'شعري بيقع', 'فراغات في الشعر', 'شعري خفيف', 'خفيفه من قدام']],
    ['hairsplit', ['تقصف', 'متقصف', 'مقصف', 'اطراف شعري', 'اطراف الشعر']],
    ['hairdry', ['شعر جاف', 'شعري جاف', 'شعر ناشف', 'شعري ناشف', 'جفاف الشعر', 'شعري ناشف']],
    ['hairoily', ['شعر دهني', 'شعري دهني', 'فروه دهنيه', 'شعري بيدهن', 'دهنيه في الشعر']],
    ['itch', ['هرش', 'هرشه', 'بهرش', 'بتهرش', 'حكه', 'بتحك', 'حكاك']],
    ['nails', ['اظافر', 'اظافري', 'ضوافر', 'اظفر']],
    ['lips', ['شفايف', 'شفايفي', 'شفيفه', 'تشقق الشفايف', 'جفاف الشفايف']],
    ['body', ['جسمي', 'بشره الجسم', 'الجسم', 'كوع', 'كوعي', 'ركب', 'ركبه']],
    ['eyes', ['انتفاخ', 'منتفخه تحت العين', 'تعب تحت العين', 'اكياس تحت العين']],
    ['dark', ['هالات', 'هاله', 'سواد تحت', 'تحت العين', 'تحت عيني', 'دوائر سودا', 'دوائر سوده', 'عيون سودا', 'عيون سوده']],
    ['pigment', ['تصبغ', 'بقع', 'بقعه', 'اسمرار', 'كلف', 'سواد', 'نمش', 'لون غامق']],
    ['acne', ['حبوب', 'حبه', 'بثور', 'بثره', 'رؤوس سودا', 'رؤوس سوده', 'مسام مسدوده']],
    ['dry', ['جفاف', 'جاف', 'ناشف', 'نشفه', 'بتقشر', 'تقشير', 'قشور', 'مشدوده', 'بتشد', 'بتنشف']],
    ['oily', ['دهنيه', 'دهني', 'دهون', 'لمعه', 'بتلمع', 'زيتيه', 'مسام']],
    ['sensitive', ['حساسيه', 'حساسه', 'حمرا', 'احمرار', 'بتحمر', 'تهيج', 'حرقان']],
    ['aging', ['تجاعيد', 'خطوط', 'ترهل', 'خط رفيع']],
    ['brighten', ['تفتيح', 'تفتح', 'فتح لون', 'اشراف', 'اشراق', 'بياض', 'تبييض', 'توحيد اللون', 'باهته', 'باهت']],
    ['hydrate', ['ترطيب', 'مرطب', 'برطب', 'رطوبه']],
    ['makeup', ['مكياج', 'ميك اب', 'ميكاب', 'روج', 'بلاشر', 'احمر شفاه']],
    ['gift', ['هديه', 'هدايا', 'اجيب لحد', 'عشان اهدي']],
];

const HAIR_CONCERNS: Concern[] = ['dandruff', 'hairloss', 'hairsplit', 'hairdry', 'hairoily'];
const OFF_FACE: Concern[] = [...HAIR_CONCERNS, 'body', 'nails', 'lips'];
const HAIR_WORD = /(شعر|شعري|فروه|فروة|راسي|الراس)/;
const BODY_WORD = /(جسم|جسمي|كوع|ركب|ركبه|اظافر|اظافري|شفايف|شفايفي)/;
const FACE_WORD = /(بشره|بشرتي|وش|وشي|وجه|وجهي)/;
const DARK_WORD = /(هاله|هالات|سواد|سوده|غمقان|دوائر)/;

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
    let found = hits.sort((a, b) => a.at - b.at).map((h) => h.c);
    // "شعري جاف" is about the hair and "ركبي ناشفة" about the body: when she is
    // not talking about her face, the shared dryness words must not also be
    // read as a face complaint.
    const offFace = HAIR_WORD.test(t) || BODY_WORD.test(t);
    if (offFace && !FACE_WORD.test(t) && found.some((c) => OFF_FACE.includes(c))) {
        found = found.filter((c) => c !== 'dry' && c !== 'oily');
    }
    // "انتفاخ تحت العين" is puffiness, not dark circles: only keep the circles
    // when she actually said something about colour or darkness
    if (found.includes('eyes') && !DARK_WORD.test(t)) {
        found = found.filter((c) => c !== 'dark');
    }
    // dandruff and the itch that comes with it are one answer, not two
    if (found.includes('dandruff')) {
        found = found.filter((c) => c !== 'itch');
    }
    return found;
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
    dandruff: '',
    itch: '',
    hairloss: '',
    hairsplit: '',
    hairdry: '',
    hairoily: '',
    body: '',
    nails: '',
    lips: '',
    eyes: '',
};

/* Recognised, but the store has nothing to sell for it. Each of these answers
   honestly: names the concern back, says plainly the shop does not carry it,
   gives one practical tip, and only offers a product when one genuinely could
   help with it. */
const OFF_SHELF: Partial<
    Record<Concern, { lead: string; tip: string; bridge?: string; picks?: [string, string][] }>
> = {
    dandruff: {
        lead: 'حاجة مزعجة بجد، ومفيش عندنا شامبو أو علاج ليها لسه.',
        tip: 'اغسلي بمية فاترة مش سخنة وجففي فروة راسك كويس بعد الاستحمام، ولو القشرة مستمرة أو الهرش شديد يستاهل تشوفي دكتور جلدية.',
    },
    itch: {
        lead: 'غالباً جفاف أو حساسية من حاجة بتستخدميها، ومفيش عندنا كريم مخصوص ليه لسه.',
        tip: 'قللي المية السخنة والغيار الكتير، ولو الهرش مستمر أو معاه طفح يستاهل دكتور جلدية.',
    },
    hairloss: {
        lead: 'ليه أسباب كتير، ومنتجات الشعر مش عندنا لسه.',
        tip: 'قللي الشد والحرارة على شعرك، وخدي بالك من النوم والتغذية، ولو التساقط كتير أو مستمر يستاهل دكتور جلدية.',
    },
    hairsplit: {
        lead: 'بييجي من الحرارة والصبغات، ومفيش عندنا علاج للشعر لسه.',
        tip: 'قصّي الأطراف المتقصفة كل شهرين، وقللي المكواة والسشوار على أعلى حرارة.',
    },
    hairdry: {
        lead: 'محتاج بلسم وزيت، ودي حاجات مش عندنا لسه.',
        tip: 'حطي بلسم بعد كل غسلة، وقللي المية السخنة، ولفي شعرك بقماش قطن بدل الفوطة.',
    },
    hairoily: {
        lead: 'بيتحسن بغسيل منتظم وشامبو خفيف، ومفيش عندنا شامبو لسه.',
        tip: 'اغسليه كل يومين بشامبو خفيف، وبلاش تحطي بلسم على الفروة نفسها.',
    },
    body: {
        lead: 'الكوع والركب محتاجين ترطيب سميك ومستمر، ومفيش عندنا لوشن جسم لسه.',
        tip: 'الترطيب بيثبت أكتر لو حطيتيه على بشرة لسه مبلولة شوية بعد الحمام.',
        bridge: 'أقرب حاجة عندنا تنفع للكوع والركب:',
        picks: [['cream', 'كريم غني بالترطيب، أصله للوش بس تركيبته السميكة بتنفع للكوع والركب لو ناشفين.']],
    },
    nails: {
        lead: 'الضعيفة أو المتقصفة محتاجة ترطيب وزيت، ومفيش عندنا حاجة مخصوصة ليها لسه.',
        tip: 'حطي أي مرطب أو زيت على الأظافر والجلد حواليها بالليل، وقللي المنظفات من غير جوانتي.',
    },
    lips: {
        lead: 'محتاج حاجة في جيبك طول اليوم. مفيش عندنا بلسم شفايف مخصوص.',
        tip: 'بلاش تلعقي شفايفك، والبلسم قبل النوم أحسن حاجة.',
        bridge: 'بس البلسان اللي عندنا بيعمل الشغل ده:',
        picks: [['balm', 'بلسان مرطب بيشيل الجفاف من أول استخدام ويفضل في الجيب.']],
    },
    eyes: {
        lead: 'غالباً نوم قليل وملح كتير، ومفيش عندنا كريم مخصوص للعين لسه.',
        tip: 'نوم كفاية، وكمادات باردة الصبح، وتقليل الملح بالليل بيفرقوا أكتر من أي كريم.',
    },
};

const INVITE = 'ولو حابة، احكيلي عن بشرتك كمان وأنا أرشحلك من اللي عندنا.';

/* When she names two things and the shop can only answer one of them, the
   other one still gets a line of its own rather than being dropped. */
const NOTES: Partial<Record<Concern, string>> = {
    acne: 'الحبوب النشطة محتاجة دكتور جلدية مش منتج تجميل.',
    dandruff: 'وقشرة الشعر مفيش عندنا ليها شامبو لسه، ولو الهرش شديد يستاهل دكتور جلدية.',
    itch: 'والهرش لو مستمر أو معاه طفح يستاهل دكتور جلدية.',
    hairloss: 'وتساقط الشعر مفيش عندنا ليه حاجة لسه، ولو كتير أو مستمر يستاهل دكتور جلدية.',
    hairsplit: 'وتقصف الشعر مفيش عندنا ليه علاج لسه، قصّي الأطراف وقللي الحرارة.',
    hairdry: 'وجفاف الشعر محتاج بلسم وزيت، ودي حاجات مش عندنا لسه.',
    hairoily: 'ودهنية الشعر بتحتاج شامبو خفيف وغسيل منتظم، ومفيش عندنا شامبو لسه.',
    body: 'وبشرة الجسم محتاجة ترطيب سميك بعد الحمام.',
    nails: 'والأظافر محتاجة زيت أو مرطب على الجلد حواليها.',
    lips: 'والشفايف محتاجة بلسم يفضل معاكي طول اليوم.',
    eyes: 'وانتفاخ العين بيتحسن بنوم كفاية وكمادات باردة.',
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
    dandruff: {},
    itch: {},
    hairloss: {},
    hairsplit: {},
    hairdry: {},
    hairoily: {},
    body: {},
    nails: {},
    lips: {},
    eyes: {},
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
    dandruff: [],
    itch: [],
    hairloss: [],
    hairsplit: [],
    hairdry: [],
    hairoily: [],
    body: [],
    nails: [],
    lips: [],
    eyes: [],
};

const ASK =
    'مش فاهمة قصدك بالظبط. اكتبيلي أكتر: عندك جفاف، حبوب، تصبغات، هالات، قشرة في الشعر، تساقط، ولا حاجة تانية؟';

export type ChatReply = { lead: string; picks: Pick[]; note?: string; ask?: boolean };

const picksFor = (c: Concern): Pick[] =>
    ORDER[c]
        .map((id) => ({ id, why: WHY[c][id] }))
        .filter((p) => Boolean(p.why))
        .slice(0, 3);

export function replyTo(found: Concern[]): ChatReply {
    if (found.length === 0) {
        return { lead: ASK, picks: [], ask: true };
    }
    const primary = found[0];
    const rest = found.filter((c, i) => i > 0 && c !== primary);
    const combo = rest.length ? `${CONCERN_LABEL[primary]} و${rest.map((c) => CONCERN_LABEL[c]).join(' و')} مع بعض. ` : '';

    const off = OFF_SHELF[primary];
    if (off) {
        // the concern is named back either way: by the pair when she gave two,
        // by its own name when it stands alone
        const open = rest.length ? combo : `${CONCERN_LABEL[primary]}. `;
        const own = (off.picks ?? []).map(([id, why]) => ({ id, why })).slice(0, 3);
        const alsoStocked = rest.find((c) => ORDER[c].length > 0);
        const leftOver = rest.filter((c) => c !== alsoStocked).map((c) => NOTES[c]).filter(Boolean).slice(0, 2).join(' ');
        if (own.length > 0) {
            return {
                lead: `${open}${off.lead} ${off.tip} ${off.bridge ?? ''}`.trim(),
                picks: own,
                note: leftOver || undefined,
            };
        }
        // nothing in the shop for this one: answer it, then answer her skin too
        // if she happened to mention it in the same breath
        if (alsoStocked) {
            return {
                lead: `${open}${off.lead} ${off.tip} وعن ${CONCERN_LABEL[alsoStocked]} عندنا:`,
                picks: picksFor(alsoStocked),
                note: leftOver || undefined,
            };
        }
        return { lead: `${open}${off.lead} ${off.tip} ${INVITE}`, picks: [], note: leftOver || undefined };
    }

    const lead = combo ? `${combo}${LEAD[primary]}` : LEAD[primary];
    const notes = rest
        .map((c) => NOTES[c])
        .filter(Boolean)
        .slice(0, 2)
        .join(' ');
    return { lead, picks: picksFor(primary), note: notes || undefined };
}
