/* طرق الدفع والتحويل اليدوي.
   جدول الأوردرات فيه عمود notes نصّي، فبنكتب حالة الدفع في أول سطر منه بصيغة
   ثابتة، واللوحة بتقراها وتعدّلها من غير ما تلمس كلام العميل:

       [YOKA-PAY method=instapay status=pending ref=123456]
       كلام العميل

   لو السطر مش موجود (أوردر قديم) بنعتبره دفع عند الاستلام. */

export type PayMethod = 'cod' | 'instapay' | 'wallet';
export type PayStatus = 'cod' | 'pending' | 'paid';

export type PayRecord = { method: PayMethod; status: PayStatus; ref: string; note: string };

export const PAY_LABEL: Record<PayMethod, string> = {
    cod: 'الدفع عند الاستلام',
    instapay: 'إنستا باي',
    wallet: 'محفظة إلكترونية',
};

export const PAY_STATUS_LABEL: Record<PayStatus, string> = {
    cod: 'بيتدفع عند الاستلام',
    pending: 'بانتظار تأكيد التحويل',
    paid: 'اتأكد التحويل',
};

const METHODS: PayMethod[] = ['cod', 'instapay', 'wallet'];
const STATUSES: PayStatus[] = ['cod', 'pending', 'paid'];

const TAG = /^\[YOKA-PAY method=([a-z]+) status=([a-z]+) ref=([^\]\n]*)\]\s*/;

/* رقم العملية: حروف وأرقام وشُرَط بس، عشان ما يكسرش السطر */
export const cleanRef = (s: string) => s.replace(/[^\p{L}\p{N}\-_/.]/gu, '').slice(0, 40);

export function readPay(notes: string | null | undefined): PayRecord {
    const raw = (notes || '').replace(/^\uFEFF/, '');
    const m = TAG.exec(raw);
    if (!m) return { method: 'cod', status: 'cod', ref: '', note: raw.trim() };
    const method = (METHODS as string[]).includes(m[1]) ? (m[1] as PayMethod) : 'cod';
    const status = (STATUSES as string[]).includes(m[2]) ? (m[2] as PayStatus) : 'pending';
    return { method, status, ref: m[3].trim(), note: raw.slice(m[0].length).trim() };
}

export function writePay(record: PayRecord): string {
    const ref = cleanRef(record.ref);
    const head = `[YOKA-PAY method=${record.method} status=${record.status} ref=${ref}]`;
    const note = record.note.trim();
    return note ? `${head}\n${note}` : head;
}

export function withPayStatus(notes: string | null | undefined, status: PayStatus): string {
    return writePay({ ...readPay(notes), status });
}
