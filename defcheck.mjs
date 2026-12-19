import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const t0 = Date.now();
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
await p.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, 1600));
const r = await p.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0];
  const w = document.querySelector('.rk-win');
  return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd),
    flakes: document.querySelectorAll('.rk-snow i').length,
    winter: w ? w.innerText.split('\n').slice(0,3).join(' | ') : null,
    tags: document.querySelectorAll('.rk-gift-tag').length,
    ribbon: document.querySelectorAll('.rk-off-ribbon').length };
});
console.log('DEFAULT', JSON.stringify(r));
await p.screenshot({ path: '/downloads/logo/WD-default.png' });
await b.close();
