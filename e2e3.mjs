import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.evaluateOnNewDocument(() => {
    const orig = window.fetch;
    window.__calls = [];
    window.fetch = function (url, init) {
        try {
            const u = String(url);
            if (u.includes('/rest/v1/orders')) {
                window.__calls.push({ url: u, init: JSON.parse(JSON.stringify(init || {})), body: String((init || {}).body || '').slice(0, 300) });
            }
        } catch {}
        return orig.apply(this, arguments);
    };
});
await p.setViewport({ width: 390, height: 844 });
await p.goto(B + '/product/cream/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ضيف للسلة')).click(); });
await new Promise((r) => setTimeout(r, 500));
await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.type('input[placeholder="اسمك الكامل"]', 'تجربة');
await p.type('input[placeholder="01xxxxxxxxx"]', '01000000000');
await p.select('select', 'القاهرة');
await p.type('textarea', 'شارع تجريبي ١٢، الدور الثاني، أمام الصيدلية');
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => /التالي|كمّل|مراجعة/.test(e.textContent))?.click(); });
await new Promise((r) => setTimeout(r, 600));
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => /تأكيد/.test(e.textContent))?.click(); });
await new Promise((r) => setTimeout(r, 2500));
const calls = await p.evaluate(() => window.__calls);
console.log('CAPTURED', calls.length);
const replay = await p.evaluate(async (c) => {
    const KEY = 'sb_publishable_MeGwp37l-VgqvDCgRbz8pA_99RYl2x0';
    const body = JSON.parse(c.body);
    body.id = crypto.randomUUID();
    const r = await fetch('https://pzzurpnmcreiulrokqih.supabase.co/rest/v1/orders', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) });
    return { status: r.status, text: (await r.text()).slice(0, 200), id: body.id };
}, calls[0]);
console.log('REPLAY', JSON.stringify(replay));
await b.close();
