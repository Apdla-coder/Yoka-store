import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
const log = [];
p.on('request', (r) => {
    const u = r.url();
    if (u.includes('/rest/v1/')) {
        const h = r.headers();
        log.push({ m: r.method(), path: u.split('/rest/v1/')[1].split('?')[0], apikeyLen: (h.apikey || '').length, apikey: (h.apikey || '').slice(0, 14), auth: h.authorization ? 'yes' : 'no', prefer: h.prefer || '', ct: h['content-type'] || '', ua: (h['user-agent'] || '').slice(0, 20) });
    }
});
p.on('response', async (r) => {
    const u = r.url();
    if (u.includes('/rest/v1/orders') || u.includes('/rest/v1/order_items')) {
        let body = '';
        try { body = (await r.text()).slice(0, 160); } catch {}
        log.push({ resp: u.split('/rest/v1/')[1].split('?')[0], status: r.status(), body });
    }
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
await new Promise((r) => setTimeout(r, 3000));
console.log(JSON.stringify(log, null, 1));
await b.close();
