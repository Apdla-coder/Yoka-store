import puppeteer from 'puppeteer-core';
const base='http://localhost:8098';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const errs=[];
const p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const t0=Date.now();
await p.goto(base+'/#/',{waitUntil:'domcontentloaded'});
for (const m of [140,420,760,1080,1320,1520,1720,2000]) {
  const w=m-(Date.now()-t0); if(w>0) await sleep(w);
  await p.screenshot({path:`/downloads/logo/hook-${String(m).padStart(4,'0')}.png`});
  console.log('frame',m,'actual',Date.now()-t0);
}
await sleep(2600);
await p.screenshot({path:'/downloads/logo/v6-home-m.png'});
const st=await p.evaluate(()=>{const t=document.querySelector('.rk-track');return {tr:getComputedStyle(t).transform, dots:[...document.querySelectorAll('.rk-dot')].map(d=>d.getAttribute('aria-pressed'))};});
console.log('settled',JSON.stringify(st));
// mouse drag left -> next slide
const box=await p.evaluate(()=>{const r=document.querySelector('.rk-hero').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
const cy=box.y+box.h*0.6;
await p.mouse.move(box.x+box.w*0.78, cy);
await p.mouse.down();
for (let i=1;i<=10;i++){ await p.mouse.move(box.x+box.w*0.78-(box.w*0.5*i/10), cy+1); await sleep(16); }
await p.mouse.up();
await sleep(900);
const st2=await p.evaluate(()=>({tr:getComputedStyle(document.querySelector('.rk-track')).transform, dots:[...document.querySelectorAll('.rk-dot')].map(d=>d.getAttribute('aria-pressed')), word:document.querySelector('.rk-word').innerText.replace(/\n/g,'|')}));
console.log('after-drag',JSON.stringify(st2));
await p.screenshot({path:'/downloads/logo/v6-drag-m.png'});
await p.close();
const d=await b.newPage(); d.on('pageerror',e=>errs.push(e.message));
await d.setViewport({width:1440,height:900,deviceScaleFactor:2});
await d.goto(base+'/#/',{waitUntil:'domcontentloaded'});
await sleep(3200);
await d.screenshot({path:'/downloads/logo/v6-home-d.png'});
await d.close();
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
await b.close();
