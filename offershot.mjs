import puppeteer from 'puppeteer-core';
const B = 'http://127.0.0.1:8099/Yoka-store';
const SB = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const CONTENT = [
    { key: 'offers', value: { on: true, title: 'عروض الأسبوع', items: [
        { id: 'serum', note: 'الأكثر طلباً، وخصم على العلبة الكبيرة' },
        { id: 'lipstick', note: '' },
        { id: 'blush', note: '' },
        { id: 'balm', note: 'حجمين في عرض واحد' },
    ] } },
    { key: 'order', value: ['hero', 'consult', 'offers', 'essentials', 'editorial', 'bestsellers', 'seasonal', 'sealband', 'trust', 'cards'] },
];
// نفس صفوف المتجر، ومعاها سعر قديم على اتنين عشان الخصم يبان في اللقطة
const prods = await (await fetch(`${SB}/rest/v1/products?select=*&order=sort.asc`, { headers: { apikey: KEY } })).json();
const withOffer = prods.map((p) => (p.id === 'serum' ? { ...p, compare_at: 400 } : p.id === 'lipstick' ? { ...p, compare_at: 250 } : p));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setRequestInterception(true);
p.on('request', (r) => {
    const u = r.url();
    if (r.method() === 'OPTIONS') {
        return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'authorization,apikey,content-type,prefer' }, body: '' });
    }
    if (u.includes('/rest/v1/site_content')) {
        return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(CONTENT) });
    }
    if (u.includes('/rest/v1/products')) {
        return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(withOffer) });
    }
    return r.continue();
});
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto(B + '/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 1200));
const info = await p.evaluate(() => {
    const el = document.querySelector('.rk-off');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { y: r.top + window.scrollY, h: r.height };
});
console.log('OFFERS', JSON.stringify(info));
const blocks = await p.evaluate(() => [...document.querySelectorAll('.rk-h2,.rk-ask,.rk-off,.rk-ess,.rk-edit,.rk-cloud')].map((e) => e.className.split(' ')[0]));
console.log('ORDER', JSON.stringify(blocks));
if (info) {
    await p.evaluate((y) => window.scrollTo(0, y - 30), info.y);
    await new Promise((r) => setTimeout(r, 500));
    await p.screenshot({ path: '/downloads/logo/OF1-offers.png' });
    await p.evaluate((y) => window.scrollTo(0, y + 210), info.y);
    await new Promise((r) => setTimeout(r, 400));
    await p.screenshot({ path: '/downloads/logo/OF2-offers-row.png' });
    await p.evaluate((y) => window.scrollTo(0, y + 400), info.y);
    await new Promise((r) => setTimeout(r, 400));
    await p.screenshot({ path: '/downloads/logo/OF3-offers-end.png' });
}
await b.close();
