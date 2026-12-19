/* مستشار YOKA: understanding first, then words.
   The message is read into facts (what, where, how bad, how long, what she
   tried), and the reply is written from those facts at answer time, so the same
   concern phrased differently comes back differently. A real model answers when
   its key is present; the composer below is the fallback and never leaves a
   clear concern unanswered. */

import { CONCERN_LABEL, type Concern, type Pick, detect, normalise } from './consult';

export type Facts = {
    concerns: Concern[];
    area?: 'face' | 'hair' | 'body' | 'nails' | 'lips' | 'eyes';
    severity?: 'mild' | 'high';
    duration?: 'short' | 'long';
    tried?: boolean;
    thin: boolean;
};

const AREAS: [NonNullable<Facts['area']>, RegExp][] = [
    ['hair', /(شعر|شعري|فروه|فروة|راسي)/],
    ['nails', /(اظافر|اظافري|ضوافر)/],
    ['lips', /(شفايف|شفايفي)/],
    ['eyes', /(عين|عيني|تحت العين)/],
    ['body', /(جسم|جسمي|كوع|ركب|ايد|ايدي|رجل|رجلي)/],
    ['face', /(بشره|بشرتي|وش|وشي|وجه|وجهي)/],
];

const HIGH = /(شديد|شديده|كتير|كتيره|مضايق|مضايقاني|وجع|بيوجعني|مش قادر|مش قادره|سنه|سنين)/;
const MILD = /(خفيف|خفيفه|بسيط|شويه|صغير)/;
const LONG = /(شهر|شهور|سنه|سنين|فتره|زمان|من زمان|مده|كذا شهر)/;
const SHORT = /(يوم|يومين|ايام|اسبوع|اسابيع|لسه|جديد)/;
const TRIED = /(جربت|استخدمت|بستخدم|بستعمل|عملت|روحت لدكتور)/;
const VAGUE = /(مشكله|مشكله في|تعبانه|تعبان|وحشه|مش عارفه|محتاجه حاجه|محتاجه مساعده|عندي حاجه)/;

export function read(text: string): Facts {
    const t = normalise(text);
    const concerns = detect(text);
    const area = AREAS.find(([, re]) => re.test(t))?.[0];
    const severity = HIGH.test(t) ? 'high' : MILD.test(t) ? 'mild' : undefined;
    const duration = LONG.test(t) ? 'long' : SHORT.test(t) ? 'short' : undefined;
    const tried = TRIED.test(t);
    const thin = concerns.length === 0 && (VAGUE.test(t) || Boolean(area));
    return { concerns, area, severity, duration, tried, thin };
}

/* A tiny deterministic generator: the same message on a different turn picks a
   different wording, so nobody sees the same paragraph twice. */
function pick<T>(list: T[], seed: number): T {
    return list[Math.abs(seed) % list.length];
}

const OPEN: string[] = [
    'فهمت.',
    'تمام، خلينا نمسكها واحدة واحدة.',
    'آه، ده بجد مزعج.',
    'مش حاجة غريبة، وكتير بتحصل.',
    'خديها مني بالراحة، ليها حل.',
];

const OPEN_LONG: string[] = [
    'طالما مكملة معاكي من فترة، خلينا نبص على السبب مش على العرض بس.',
    'من فترة كده ولسه موجودة؟ يبقى محتاجة خطة مش حل سريع.',
];

const OPEN_HIGH: string[] = [
    'لو مضايقاكي للدرجة دي، يبقى محتاجة حل مش ترقيع.',
    'بالشكل ده مش حاجة تتساب، خصوصاً إنها مأثرة فيك.',
];

const OPEN_TRIED: string[] = [
    'طالما جربتي حاجات قبل كده ولسه موجودة، يبقى نغير الطريقة.',
    'إنك جربتي قبل كده بيفرق، خلينا نعمل حاجة مختلفة.',
];

export type Composed = { lead: string; picks: Pick[]; note?: string; ask?: boolean };

const CLARIFY: Partial<Record<NonNullable<Facts['area']>, string>> = {
    face: 'ابعتيني أكتر: بشرتك جافة ولا دهنية ولا مختلطة؟ وفيها حبوب، بقع، هالات، ولا حساسية؟',
    hair: 'ابعتيني أكتر: القشرة في الفروة بس ولا الجسم كمان، والشعر دهني ولا جاف؟',
    body: 'ابعتيني أكتر: الجفاف في إيدك ورجلك بس ولا في الجسم كله؟',
    nails: 'ابعتيني أكتر: الأظافر بتتكسر ولا بتتقشر، والجلد حواليها ناشف؟',
    lips: 'ابعتيني أكتر: شفايفك ناشفة طول الوقت ولا في الشتا بس؟',
    eyes: 'ابعتيني أكتر: الهالات سودة ولا العين منتفخة، ومن امتى؟',
};

const hash = (t: string): number => {
    let h = 0;
    for (let i = 0; i < t.length; i += 1) h = (h * 31 + t.charCodeAt(i)) | 0;
    return h;
};

const INVITES: string[] = [
    'ولو حابة، احكيلي عن بشرتك كمان وأنا أرشحلك من اللي عندنا.',
    'لو عندك سؤال تاني عن بشرتك، اكتبيهولي وأنا معاكي.',
    'وأي حاجة تانية في بشرتك، قوليلي وأنا أشوفها معاك.',
];

export function compose(f: Facts, ctx: { turn: number; text: string; rule: (found: Concern[]) => { lead: string; picks: Pick[]; note?: string; ask?: boolean } }): Composed {
    if (f.thin) {
        const q = (f.area && CLARIFY[f.area]) || CLARIFY.face!;
        return { lead: q, picks: [], ask: true };
    }
    const base = ctx.rule(f.concerns);
    const label = CONCERN_LABEL[f.concerns[0]] ?? '';
    if (!label) return base;
    const seed = ctx.turn * 13 + hash(ctx.text) + f.concerns.length * 7 + (f.severity === 'high' ? 3 : 0) + (f.duration === 'long' ? 5 : 0);
    const open = f.severity === 'high'
        ? pick(OPEN_HIGH, seed)
        : f.duration === 'long'
          ? pick(OPEN_LONG, seed)
          : f.tried
            ? pick(OPEN_TRIED, seed)
            : pick(OPEN, seed);
    // the closing line moves with the same seed, so two phrasings of one
    // concern never come back word for word
    const tail = INVITES[Math.abs(hash(ctx.text + '#' + ctx.turn)) % INVITES.length];
    const lead = base.lead.includes('احكيلي عن بشرتك كمان')
        ? `${open} ${base.lead.replace(/ولو حابة، احكيلي عن بشرتك كمان وأنا أرشحلك من اللي عندنا\.?/, tail)}`
        : `${open} ${base.lead}`;
    return { ...base, lead };
}

/* ---------- the model ---------- */

const KEY = String(((import.meta as unknown as { env?: Record<string, string> }).env ?? {}).VITE_GEMINI_KEY ?? '');
const ENDPOINT =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent';

export type CatalogItem = { id: string; name: string; price: number; blurb: string };
export type Turn = { who: 'me' | 'bot'; text: string };

const RULES = `انتِ "مستشار YOKA"، بائعة عناية بالبشرة في متجر مصري صغير. اتكلمي مصري بسيط، ودود، ومباشر، وبصيغة المؤنث، وجمل قصيرة.
قواعد صارمة:
1) ما تخترعيش منتج ولا سعر ولا مكون مش موجود في القائمة اللي تحت.
2) لو المتجر مفيهوش حاجة تناسب اللي بتقوليه، قوليها بصراحة واقترحي حاجة عملية واحدة بس.
3) أي حاجة مستمرة أو بتزيد سوء أو حبوب نشطة: انصحي بزيارة دكتور جلدية. إنتي مش دكتورة ومش بتشخصي.
4) ما توعديش بشفاء أو نتيجة مضمونة.
5) لو الكلام مبهم، اسألي سؤال توضيحي واحد بس.
6) ما تكرريش نفس صيغة الافتتاح، وابدئي كل رد بشكل مختلف.
7) رد واحد قصير: من سطرين لتلاتة، من غير تعداد ولا ماركداون.
بعد الرد، اكتبي في آخر سطر: PRODUCTS: ثم IDs المنتجات اللي رشحتيها من القائمة، مفصولة بفاصلة، أو كلمة none.`;

export async function askModel(history: Turn[], catalogue: CatalogItem[]): Promise<{ text: string; ids: string[] } | null> {
    if (!KEY) return null;
    const list = catalogue.map((p) => `- ${p.id} | ${p.name} | ${p.price} ج.م | ${p.blurb}`).join('\n');
    const contents = history.slice(-8).map((m) => ({
        role: m.who === 'me' ? 'user' : 'model',
        parts: [{ text: m.text }],
    }));
    const body = {
        systemInstruction: { parts: [{ text: `${RULES}\n\nالمنتجات المتاحة:\n${list}` }] },
        contents,
        generationConfig: { temperature: 0.9, maxOutputTokens: 220, topP: 0.95 },
    };
    const ctl = new AbortController();
    const timer = window.setTimeout(() => ctl.abort(), 9000);
    try {
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
            body: JSON.stringify(body),
            signal: ctl.signal,
        });
        if (!res.ok) return null;
        const data = await res.json();
        const raw: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
        if (!raw.trim()) return null;
        const cut = raw.split(/PRODUCTS\s*:/i);
        const text = cut[0].trim().replace(/\s+/g, ' ');
        const ids = (cut[1] ?? '')
            .split(/[,\n]/)
            .map((x) => x.trim().replace(/[^a-z-]/gi, '').toLowerCase())
            .filter((id) => catalogue.some((p) => p.id === id))
            .slice(0, 3);
        if (!text) return null;
        return { text, ids };
    } catch {
        return null;
    } finally {
        window.clearTimeout(timer);
    }
}

export function modelReady(): boolean {
    return Boolean(KEY);
}
