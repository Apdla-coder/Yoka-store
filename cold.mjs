import puppeteer from 'puppeteer-core';
const runs = [];
for (let i = 0; i < 3; i++) {
    const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'], headless: 'new' });
    const p = await b.newPage();
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await p.goto('https://apdla-coder.github.io/Yoka-store/?cb=' + Math.random(), { waitUntil: 'domcontentloaded' });
    await p.evaluate(() => document.fonts.ready);
    await new Promise(r => setTimeout(r, 900));
    const t = await p.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0]?.startTime) || 0), flakes: document.querySelectorAll('.rk-snow i').length };
    });
    runs.push(t);
    await b.close();
}
console.log(JSON.stringify(runs));
