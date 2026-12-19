import puppeteer from 'puppeteer-core';
const B = 'https://apdla-coder.github.io/Yoka-store';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setCacheEnabled(false);
await p.evaluateOnNewDocument(() => {
    const orig = window.fetch;
    window.__seen = [];
    window.fetch = async function (url, init) {
        const u = String(url);
        try {
            const res = await orig.apply(this, arguments);
            if (u.includes('/rest/v1/orders')) {
                let txt = '';
                try { txt = (await res.clone().text()).slice(0, 120); } catch {}
                window.__seen.push({ url: u.split('/rest/v1/')[1], status: res.status, body: txt });
            }
            return res;
        } catch (e) {
            if (u.includes('/rest/v1/orders')) window.__seen.push({ url: u, error: String(e).slice(0, 120) });
            throw e;
        }
    };
});
p.on('request', (r) => { if (r.url().includes('/rest/v1/orders') && r.method() === 'POST') { console.log('POSTDATA', JSON.stringify((r.postData() || '').slice(0, 120))); console.log('HEADERS', JSON.stringify(r.headers())); } });
await p.setViewport({ width: 390, height: 844 });
let js='';
for (let i=0;i<12;i++){
  await p.goto(B + '/checkout/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
  js = await p.evaluate(()=>[...performance.getEntriesByType('resource')].map(r=>r.name).filter(n=>/index-.*\.js/.test(n)).map(n=>n.split('/').pop()).join(','));
  if (js.includes('CQqI81Dh')) break;
  await new Promise(r=>setTimeout(r,5000));
}
console.log('LIVE JS:', js);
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
console.log(JSON.stringify(await p.evaluate(() => window.__seen), null, 1));
await b.close();
