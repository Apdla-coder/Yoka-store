import puppeteer from 'puppeteer-core';
const B = process.env.B || 'http://127.0.0.1:8099/Yoka-store';
const SB = 'https://pzzurpnmcreiulrokqih.supabase.co';
const KEY = 'sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const CONTENT = [
    { key: 'offers', value: { on: true, title: 'عروض الأسبوع', items: [
        { id: 'serum', note: 'الأكثر طلباً، وخصم على العلبة الكبيرة' },
        { id: 'lipstick', note: '' },
        { id: 'blush', note: '' },
    ] } },
    { key: 'seasonal', value: {
        on: true,
        title: 'هدايا الشتا',
        body: 'الشتا أجمل حاجة فيه إنك تدّي حد حاجة صغيرة تفرحه. اختاري من اللي تحت، وإحنا بنغلّفها ونكتب اسمك على الكارت.',
        ids: ['perfume', 'lipstick', 'balm', 'brush'],
        snow: true, theme: true,
        heroLine: 'كل حاجة بتوصل مغلّفة، وفيه كارت صغير باسمك.',
        giftIds: ['perfume', 'balm', 'brush'],
        ribbon: true,
    } },
    { key: 'order', value: ['hero', 'consult', 'offers', 'seasonal', 'essentials', 'editorial', 'bestsellers', 'sealband', 'trust', 'cards'] },
];
const prods = await (await fetch(`${SB}/rest/v1/products?select=*&order=sort.asc`, { headers: { apikey: KEY } })).json().catch(() => null);
const withOffer = (prods || []).map((p) => (p.id === 'serum' ? { ...p, compare_at: 400 } : p));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setRequestInterception(true);
p.on('request', (r) => {
    const u = r.url();
    if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'authorization,apikey,content-type,prefer' }, body: '' });
    if (u.includes('/rest/v1/site_content')) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(CONTENT) });
    if (u.includes('/rest/v1/products') && withOffer.length) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(withOffer) });
    return r.continue();
});
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const t0 = Date.now();
await p.goto(B + '/?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
const dcl = Date.now() - t0;
await p.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 1500));
const info = await p.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd),
        flakes: document.querySelectorAll('.rk-snow i').length,
        scene: document.querySelectorAll('.rk-xmas-hero img').length,
        win: !!document.querySelector('.rk-win.is-xmas'), baubles: document.querySelectorAll('.rk-win-baubles svg').length };
});
console.log('INFO', JSON.stringify({ ...info, nav: dcl }));
await p.screenshot({ path: '/downloads/logo/X1-hero.png' });
const y = await p.evaluate(() => { const e = document.querySelector('.rk-win'); return e ? e.getBoundingClientRect().top + window.scrollY : null; });
console.log('WINTER_Y', y);
if (y) { await p.evaluate((yy) => window.scrollTo(0, yy - 130), y); await new Promise((r) => setTimeout(r, 500)); await p.screenshot({ path: '/downloads/logo/X2-gifts.png' }); }
await p.goto(B + '/shop?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 1200));
await p.screenshot({ path: '/downloads/logo/X3-shop.png' });
console.log('SHOP_ORN', await p.evaluate(() => document.querySelectorAll('.rk-shop-orn').length));
await p.goto(B + '/cart?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: '/downloads/logo/X4-cart.png' });
await p.goto(B + '/wishlist?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: '/downloads/logo/X7-wish.png' });
await b.close();
