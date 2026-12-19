import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
for(const W of [1440,390,360]){
const p=await b.newPage(); await p.setViewport({width:W,height:900});
await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,500));
await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,1200));
const o=await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.rk-ess-card')];
  return {n:cards.length,hidden:cards.filter(c=>getComputedStyle(c).opacity!=='1').length,
    rev:[...document.querySelectorAll('[data-reveal]')].filter(e=>!e.className.includes('is-in')).length,
    totalRev:document.querySelectorAll('[data-reveal]').length,
    docW:document.documentElement.scrollWidth, vw:innerWidth};
});
console.log(W, JSON.stringify(o));
await p.screenshot({path:`/tmp/chk-${W}.png`,fullPage:true});
await p.close();
}
await b.close();
