import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const W of [1440,900]){
  const p=await b.newPage(); await p.setViewport({width:W,height:900});
  await p.goto('http://localhost:8098/#/product/cream',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
  await new Promise(r=>setTimeout(r,800));
  const o=await p.evaluate(()=>{const r=e=>{const b=e.getBoundingClientRect();return[Math.round(b.x),Math.round(b.width),Math.round(b.height)]};
    return {docW:document.documentElement.scrollWidth,stage:r(document.querySelector('.rk-pstage')),pg:r(document.querySelector('.rk-pg')),h:document.body.scrollHeight};});
  console.log(W,JSON.stringify(o));
  await p.screenshot({path:`/downloads/logo/P93-${W}.png`,fullPage:true});
  await p.close();
}
await b.close();
