import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const out={};
for(const [W,tag] of [[390,'m'],[1440,'d']]){
  const p=await b.newPage();
  await p.setCacheEnabled(false);
  await p.setViewport({width:W,height:W>=900?900:844,deviceScaleFactor:2});
  await p.goto(`${B}/product/cream/?cb=${Math.random()}`,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
  const info=await p.evaluate(()=>{
    const cs=s=>getComputedStyle(document.querySelector(s));
    const on=()=>[...document.querySelectorAll('.rk-gal-frame img')].findIndex(i=>i.classList.contains('is-on'));
    const h=()=>Math.round(document.querySelector('.rk-gal-frame').getBoundingClientRect().height);
    return {js:[...document.scripts].map(s=>s.src).filter(Boolean).join(','),
      page:cs('.rk-pdp').backgroundColor, ink:cs('.rk-pdp-name').color, buy:cs('.rk-pdp-buy').backgroundColor,
      arrows:document.querySelectorAll('.rk-gal-arrow').length, dots:document.querySelectorAll('.rk-gal-dots button').length,
      at:on(), h1:h()};
  });
  // arrow test: right arrow = previous
  await p.click('.rk-gal-back'); await new Promise(r=>setTimeout(r,500));
  const afterBack=await p.evaluate(()=>({at:[...document.querySelectorAll('.rk-gal-frame img')].findIndex(i=>i.classList.contains('is-on')),
    h:Math.round(document.querySelector('.rk-gal-frame').getBoundingClientRect().height), y:window.scrollY}));
  await p.click('.rk-gal-fwd'); await new Promise(r=>setTimeout(r,500));
  const afterFwd=await p.evaluate(()=>[...document.querySelectorAll('.rk-gal-frame img')].findIndex(i=>i.classList.contains('is-on')));
  // swipe left on the frame (next)
  const box=await p.evaluate(()=>{const r=document.querySelector('.rk-gal-frame').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
  await p.touchscreen.touchStart(box.x+120,box.y);
  await p.touchscreen.touchMove(box.x-120,box.y);
  await p.touchscreen.touchEnd();
  await new Promise(r=>setTimeout(r,600));
  const afterSwipe=await p.evaluate(()=>[...document.querySelectorAll('.rk-gal-frame img')].findIndex(i=>i.classList.contains('is-on')));
  out[tag]={...info,afterBack,afterFwd,afterSwipe};
  await p.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,300));
  await p.screenshot({path:`/downloads/logo/Z-pdp-top-${tag}.png`});
  await p.evaluate(()=>window.scrollTo(0,520)); await new Promise(r=>setTimeout(r,400));
  await p.screenshot({path:`/downloads/logo/Z-pdp-specs-${tag}.png`});
  await p.close();
}
console.log(JSON.stringify(out,null,1));
await b.close();
