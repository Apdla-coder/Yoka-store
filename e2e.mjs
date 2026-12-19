import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
const posts = [];
p.on('response', async (r) => {
    const u = r.url();
    if (u.includes('/rest/v1/orders') || u.includes('/rest/v1/order_items')) {
        let body = '';
        try { body = (await r.text()).slice(0, 220); } catch {}
        posts.push({ path: u.split('/rest/v1/')[1].split('?')[0], status: r.status(), body });
    }
});
await p.setViewport({ width: 390, height: 844 });
let js='';
for (let i=0;i<12;i++){
  await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
  js = await p.evaluate(()=>[...performance.getEntriesByType('resource')].map(r=>r.name).filter(n=>/index-.*\.js/.test(n)).map(n=>n.split('/').pop()).join(','));
  if (js.includes('DUDM7UV3')) break;
  await new Promise(r=>setTimeout(r,5000));
}
console.log('LIVE JS:', js);
await p.goto(B + '/product/cream/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => {
    [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ضيف للسلة')).click();
});
await new Promise((r) => setTimeout(r, 500));
await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.type('input[placeholder="اسمك الكامل"]', 'تجربة');
await p.type('input[placeholder="01xxxxxxxxx"]', '01000000000');
await p.select('select', 'القاهرة');
await p.type('textarea', 'شارع تجريبي ١٢، الدور الثاني، أمام الصيدلية');
// step 1 -> 2
await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((e) => /التالي|كمّل|مراجعة|تأكيد الطلب/.test(e.textContent));
    if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 700));
let step2 = await p.evaluate(() => [...document.querySelectorAll('button')].map((e) => e.textContent.trim()).filter(Boolean));
console.log('STEP2 buttons:', JSON.stringify(step2));
await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((e) => /تأكيد|اطلب|كمّل/.test(e.textContent));
    if (btn) btn.click();
});
await new Promise((r) => setTimeout(r, 2500));
const done = await p.evaluate(() => document.body.innerText.slice(0, 300));
console.log('PAGE:', done.replace(/\n/g, ' | '));
console.log('POSTS:', JSON.stringify(posts));
await b.close();
