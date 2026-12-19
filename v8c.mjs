import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
for(const [w,h,tag] of [[390,844,'m'],[1440,900,'d']]){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(tag+' PE '+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(tag+' CE '+m.text().slice(0,80));});
  await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:8098/#/product/perfume',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(1400);
  await p.screenshot({path:`/downloads/logo/C8-pdp-${tag}.png`,fullPage:true});
  await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(900);
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
  await sleep(800);
  const f=await p.evaluate(()=>{const el=document.querySelector('.rk-sealband');const r=el.getBoundingClientRect();return {y:r.top+window.scrollY,h:r.height};});
  await p.screenshot({path:`/downloads/logo/C8-foot-${tag}.png`,clip:{x:0,y:Math.max(0,f.y-120),width:w,height:Math.min(f.h+240,900)}});
  await p.close();
}
console.log(errs.length?[...new Set(errs)].slice(0,4).join(' | '):'clean');
await b.close();
