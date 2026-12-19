import puppeteer from 'puppeteer-core';
const URL='https://apdla-coder.github.io/Yoka-store/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
for(const [w,h,tag] of [[390,844,'m'],[1440,900,'d']]){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(tag+' PE '+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(tag+' CE '+m.text().slice(0,90));});
  await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
  await p.goto(URL,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(1200);
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
  await sleep(1200);
  await p.screenshot({path:`/downloads/logo/LV8-${tag}.png`,fullPage:true});
  if(w<500){
    await p.evaluate(()=>document.querySelector('.rk-gcard')?.scrollIntoView({block:'start'})); await sleep(900);
    await p.screenshot({path:'/downloads/logo/LV8-grid-m.png'});
  }
  await p.goto(URL+'#/product/perfume',{waitUntil:'networkidle0'}); await sleep(1400);
  await p.screenshot({path:`/downloads/logo/LV8-pdp-${tag}.png`,fullPage:w<500});
  if(w<500){await p.evaluate(()=>{const el=[...document.querySelectorAll('button,a')].find(x=>/ضيف للسلة/.test(x.textContent||''));if(el)el.click();});await sleep(900);
    await p.screenshot({path:'/downloads/logo/LV8-cart-m.png'});}
  await p.close();
}
console.log(errs.length?[...new Set(errs)].slice(0,5).join(' | '):'clean');
await b.close();
