import puppeteer from 'puppeteer-core';
const U='https://apdla-coder.github.io/Yoka-store/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
for(const [w,h,tag] of [[390,844,'m'],[1440,900,'d']]){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push(tag+' PE '+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(tag+' CE '+m.text().slice(0,80));});
  await p.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
  for(const [u,name] of [['','home'],['#/shop','shop'],['#/product/cream','pdp']]){
    await p.goto(U+u,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(1600);
    if(name!=='home'){await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);}); await sleep(700);}
    await p.screenshot({path:`/downloads/logo/L9-${name}-${tag}.png`,fullPage:true});
  }
  await p.close();
}
console.log(errs.length?[...new Set(errs)].slice(0,5).join(' | '):'clean');
await b.close();
