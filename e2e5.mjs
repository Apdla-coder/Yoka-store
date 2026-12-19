import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
const seen = [];
p.on('response', async (r) => {
    const u = r.url();
    if (u.includes('/rest/v1/')) {
        let body = '';
        try { body = (await r.text()).slice(0, 140); } catch {}
        seen.push({ path: u.split('/rest/v1/')[1].split('?')[0], status: r.status(), body });
    }
});
await p.setViewport({ width: 390, height: 844 });
let js = '';
for (let i = 0; i < 12; i++) {
    await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
    js = await p.evaluate(() => [...performance.getEntriesByType('resource')].map((r) => r.name).filter((n) => /index-.*\.js/.test(n)).map((n) => n.split('/').pop()).join(','));
    if (js.includes('j7lqU436')) break;
    await new Promise((r) => setTimeout(r, 5000));
}
console.log('LIVE JS:', js);
await p.goto(B + '/shop/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
console.log('PRODUCT READ:', JSON.stringify(seen.filter((s) => s.path === 'products').slice(0, 2)));
await p.goto(B + '/product/cream/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ضيف للسلة')).click(); });
await new Promise((r) => setTimeout(r, 500));
seen.length = 0;
await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.type('input[placeholder="اسمك الكامل"]', 'تجربة');
await p.type('input[placeholder="01xxxxxxxxx"]', '01000000000');
await p.select('select', 'القاهرة');
await p.type('textarea', 'شارع تجريبي ١٢، الدور الثاني، أمام الصيدلية');
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => /التالي|كمّل|مراجعة/.test(e.textContent))?.click(); });
await new Promise((r) => setTimeout(r, 600));
await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => /تأكيد/.test(e.textContent))?.click(); });
await new Promise((r) => setTimeout(r, 3500));
console.log('WRITE:', JSON.stringify(seen.filter((s) => s.path === 'orders' || s.path === 'order_items')));
await b.close();
