import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
await p.goto(B + '/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
const out = await p.evaluate(async () => {
    const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
    const U = 'https://pzzurpnmcreiulrokqih.supabase.co';
    const id = crypto.randomUUID();
    const body = { id, customer_name: 'تجربة', phone: '01000000000', address: 'شارع تجريبي ١٢، الدور الثاني', city: 'القاهرة', notes: '', subtotal: 275, shipping: 30, total: 305 };
    const r = await fetch(U + '/rest/v1/orders', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) });
    const t = await r.text();
    // and a product read, to see whether the browser read path works at all
    const g = await fetch(U + '/rest/v1/products?select=id,price&limit=3', { headers: { apikey: KEY } });
    const gt = await g.text();
    return { post: r.status, postBody: t.slice(0, 200), getId: id, get: g.status, getBody: gt.slice(0, 120) };
});
console.log(JSON.stringify(out, null, 1));
await b.close();
