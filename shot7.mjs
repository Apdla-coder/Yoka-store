import puppeteer from 'puppeteer-core';
const base='http://localhost:8098';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const errs=[];
const p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(base+'/#/',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
await sleep(2600);
await p.screenshot({path:'/downloads/logo/v7-hero-0.png'});
const info=await p.evaluate(()=>{
  const h=document.querySelector('.rk-h2'); const w=document.querySelector('.rk-h2-word');
  const cs=getComputedStyle(w); const r=h.getBoundingClientRect();
  return {h:[r.width,r.height], wordFont:cs.fontFamily, size:cs.fontSize, weight:cs.fontWeight,
    titleFont:getComputedStyle(document.querySelector('.rk-h2-title')).fontFamily,
    bodyFont:getComputedStyle(document.querySelector('.rk-h2-sub')).fontFamily,
    scrollH:document.documentElement.scrollHeight};
});
console.log(JSON.stringify(info));
await p.close(); await b.close();
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
