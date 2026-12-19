import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-gpu'], headless:'new'});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const base='https://apdla-coder.github.io/Yoka-store/';
const shots=[[390,844,'live-home-m',base],[1280,900,'live-home-d',base],
  [390,844,'live-prod-m',base+'#/product/serum'],[1280,900,'live-prod-d',base+'#/product/serum']];
for (const [w,h,name,url] of shots) {
  await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:w<500,hasTouch:w<500});
  await p.goto(url,{waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,1700));
  await p.screenshot({path:'/downloads/logo/'+name+'.png'});
}
// cart panel on phone
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(base+'#/product/serum',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{const btns=[...document.querySelectorAll('button')];const add=btns.find(b=>/أضف للسلة/.test(b.textContent));add&&add.click();});
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{const a=document.querySelector('.rk-bag');a&&a.click();});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/live-cart-m.png'});
// full page for section crops
await p.goto(base,{waitUntil:'networkidle0'});
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/logo/live-full-m.png',fullPage:true});
console.log('errors',JSON.stringify(errs));
await b.close();
