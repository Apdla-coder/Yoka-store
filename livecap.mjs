import puppeteer from 'puppeteer-core';
const base='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const errs=[];
const p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(base+'/#/',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
await sleep(2200);
for (let i=0;i<5;i++){
  await p.evaluate((i)=>{document.querySelectorAll('.rk-h2-dot')[i].click();}, i);
  await sleep(900);
  await p.screenshot({path:`/downloads/logo/LV-s${i}.png`});
}
const w=await p.evaluate(()=>{const el=document.querySelector('.rk-h2-slide .rk-h2-word'); const r=el.getBoundingClientRect(); return {w:r.width, h:r.height, fs:getComputedStyle(el).fontSize};});
console.log('word box',JSON.stringify(w));
// essentials
await p.evaluate(()=>document.querySelector('.rk-ess').scrollIntoView({block:'start'}));
await sleep(900);
await p.screenshot({path:'/downloads/logo/LV-ess.png'});
await p.evaluate(()=>document.querySelector('.rk-edit').scrollIntoView({block:'start'}));
await sleep(900);
await p.screenshot({path:'/downloads/logo/LV-edit.png'});
await p.close();
const d=await b.newPage(); d.on('pageerror',e=>errs.push(e.message));
await d.setViewport({width:1440,height:900,deviceScaleFactor:2});
await d.goto(base+'/#/',{waitUntil:'networkidle0'});
await d.evaluate(()=>document.fonts.ready);
await sleep(2400);
await d.screenshot({path:'/downloads/logo/LV-hero-d.png'});
await d.close(); await b.close();
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
