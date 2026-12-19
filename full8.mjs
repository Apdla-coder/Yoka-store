import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
for (const [w,h,tag] of [[390,844,'m'],[1440,900,'d']]){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(tag+' PE '+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(tag+' CE '+m.text());});
  await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
  await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await sleep(900);
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,50));}window.scrollTo(0,0);});
  await sleep(900);
  await p.screenshot({path:`/downloads/logo/F8-${tag}.png`,fullPage:true});
  if(w>500){
    const box=await p.evaluate(()=>{const el=document.querySelector('.rk-gcard')?.closest('section');if(!el)return null;const r=el.getBoundingClientRect();return {y:r.top+window.scrollY,h:r.height};});
    if(box) await p.screenshot({path:'/downloads/logo/F8-grid-d.png',clip:{x:0,y:box.y,width:1440,height:Math.min(box.h,1600)}});
    const f=await p.evaluate(()=>{const el=document.querySelector('footer')||document.querySelector('.rk-sealband');if(!el)return null;const r=el.getBoundingClientRect();return {y:r.top+window.scrollY,h:r.height};});
    if(f) await p.screenshot({path:'/downloads/logo/F8-foot-d.png',clip:{x:0,y:f.y,width:1440,height:Math.min(f.h,1200)}});
  }
  await p.close();
}
console.log(errs.length?errs.slice(0,6).join(' | '):'clean');
await b.close();
