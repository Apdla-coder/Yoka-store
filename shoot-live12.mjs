import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
// mobile heroes
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(B+'/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1200));
const n=await p.$$eval('.rk-h2-dot',e=>e.length);
for(let i=0;i<n;i++){
  await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(),i);
  await new Promise(r=>setTimeout(r,1100));
  await p.screenshot({path:`/downloads/logo/N1-h${i}.png`});
  const w=await p.evaluate(()=>{const s=document.querySelector('.rk-h2-slide');const wd=s.querySelector('.rk-h2-word');return {word:wd.textContent.trim(),fs:getComputedStyle(wd).fontSize};});
  console.log('slide',i,JSON.stringify(w));
}
await p.goto(B+'/shop',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1000));
await p.screenshot({path:'/downloads/logo/N1-shop.png'});
await p.goto(B+'/product/perfume',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1000));
await p.screenshot({path:'/downloads/logo/N1-perfume.png'});
await p.goto(B+'/product/cream',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,800));
await p.screenshot({path:'/downloads/logo/N1-cream.png'});
await p.close();
// desktop check
const d=await b.newPage(); await d.setViewport({width:1440,height:900,deviceScaleFactor:1});
await d.goto(B+'/',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200));
await d.screenshot({path:'/downloads/logo/N1-desk.png'});
await d.goto(B+'/shop',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
await d.screenshot({path:'/downloads/logo/N1-desk-shop.png'});
await d.close(); await b.close();
