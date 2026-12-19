import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const errs=[];
const p=await b.newPage(); await p.setCacheEnabled(false);
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
const reqs=[]; p.on('request',r=>{ if(!r.url().startsWith('https://apdla-coder.github.io')) reqs.push(r.url()); });
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
const t0=Date.now();
await p.goto(B+'/consult/?cb='+Math.random(),{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
const load=Date.now()-t0;
await p.screenshot({path:'/downloads/logo/L1-greet.png'});
const js=await p.evaluate(()=>[...document.scripts].map(s=>s.src).filter(Boolean).join(','));
const title=await p.title();
// typed concern
const t1=Date.now();
await p.type('.rk-cons-input','بشرتي جافة جدا وبتقشر');
await p.click('.rk-cons-send');
await p.waitForFunction(()=>document.querySelectorAll('.rk-msg').length>=3,{timeout:3000});
const reply=Date.now()-t1;
await new Promise(r=>setTimeout(r,350));
await p.screenshot({path:'/downloads/logo/L2-answer.png'});
const cards=await p.$$eval('.rk-cons-card .rk-cons-name',e=>e.map(x=>x.textContent));
// add to cart
await p.click('.rk-cons-add'); await new Promise(r=>setTimeout(r,250));
const added=await p.$eval('.rk-cons-add',e=>e.textContent+'|'+e.dataset.on);
// reset + shortcut
await p.click('.rk-cons-reset'); await new Promise(r=>setTimeout(r,250));
await p.click('.rk-cons-shortcut'); await new Promise(r=>setTimeout(r,250));
await p.screenshot({path:'/downloads/logo/L3-sheet.png'});
await p.evaluate(()=>document.querySelectorAll('.rk-cons-opt')[0].click()); await new Promise(r=>setTimeout(r,200));
await p.evaluate(()=>document.querySelectorAll('.rk-cons-opt')[2].click()); await new Promise(r=>setTimeout(r,200));
await p.evaluate(()=>document.querySelectorAll('.rk-cons-opt')[1].click()); await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/logo/L4-result.png'});
const resCards=await p.$$eval('.rk-cons-card .rk-cons-name',e=>e.map(x=>x.textContent));
console.log(JSON.stringify({load,reply,js,title,cards,added,resCards,external:reqs,errs},null,1));
await b.close();
