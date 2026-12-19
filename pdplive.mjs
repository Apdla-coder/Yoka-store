import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [id,W,tag] of [['perfume',1440,'d'],['cream',1440,'d'],['cream',390,'m']]){
  const p=await b.newPage(); await p.setViewport({width:W,height:W>=900?900:844});
  await p.goto(`${B}/product/${id}?cb=${Math.random()}`,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
  const o=await p.evaluate(()=>{const c=document.querySelector('.rk-pg-cta'),pr=document.querySelector('.rk-product');
    return {prodW:Math.round(pr.getBoundingClientRect().width),docW:document.documentElement.scrollWidth,
      ctaBg:getComputedStyle(c).backgroundColor,ctaInk:getComputedStyle(c).color,field:getComputedStyle(pr).backgroundColor};});
  console.log(id,W,JSON.stringify(o));
  await p.screenshot({path:`/downloads/logo/V93-${id}-${tag}.png`,fullPage:true});
  await p.close();
}
await b.close();
