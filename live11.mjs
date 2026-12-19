import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.setCacheEnabled(false);
await p.goto(B+'/?cb='+Date.now(),{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1400));
const n=await p.$$eval('.rk-h2-dot',e=>e.length); console.log('dots',n);
for(let i=0;i<n;i++){
  await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(),i);
  await new Promise(r=>setTimeout(r,1100));
  await p.screenshot({path:`/downloads/logo/L1-h${i}.png`});
}
await p.goto(B+'/shop?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/logo/L1-shop.png'});
await p.goto(B+'/product/perfume?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/logo/L1-perfume.png'});
await p.goto(B+'/product/cream?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/logo/L1-cream.png'});
await p.close();
const d=await b.newPage(); await d.setViewport({width:1440,height:900}); await d.setCacheEnabled(false);
await d.goto(B+'/?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1400));
await d.screenshot({path:'/downloads/logo/L1-desk.png'});
await d.goto(B+'/shop?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1000));
await d.screenshot({path:'/downloads/logo/L1-desk-shop.png'});
await d.close(); await b.close(); console.log('done');
