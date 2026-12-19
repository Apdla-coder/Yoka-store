import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const U = 'https://pzzurpnmcreiulrokqih.supabase.co';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
for (const path of ['/', '/checkout/']) {
    const p = await b.newPage();
    await p.setViewport({ width: 390, height: 844 });
    await p.goto(B + path + '?cb=' + Math.random(), { waitUntil: 'networkidle0' });
    const out = await p.evaluate(async (K, u) => {
        const id = crypto.randomUUID();
        const body = { id, customer_name: 'تجربة', phone: '01000000000', address: 'شارع تجريبي ١٢، الدور الثاني، أمام الصيدلية', city: 'القاهرة', notes: '', subtotal: 275, shipping: 45, total: 320 };
        const r = await fetch(u + '/rest/v1/orders', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) });
        return { status: r.status, text: (await r.text()).slice(0, 140), id };
    }, KEY, U);
    console.log(path, JSON.stringify(out));
    await p.close();
}
await b.close();
