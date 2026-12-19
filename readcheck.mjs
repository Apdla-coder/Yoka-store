import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
const seen = [];
p.on('response', async (r) => {
    const u = r.url();
    if (u.includes('/rest/v1/products')) {
        let body = '';
        try { body = (await r.text()).slice(0, 90); } catch {}
        seen.push({ status: r.status(), body });
    }
});
await p.setViewport({ width: 390, height: 844 });
await p.goto(B + '/shop/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 800));
console.log('PRODUCT READS:', JSON.stringify(seen));
const prices = await p.evaluate(() => [...document.querySelectorAll('.rk-gcard-price')].map((e) => e.textContent.trim()));
console.log('RENDERED:', JSON.stringify(prices));
await b.close();
