import puppeteer from 'puppeteer-core';
const args=['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args,headless:'new'});
async function shot(url,w,h,path){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:w,height:h,deviceScaleFactor:2});
  await p.goto(url,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path,fullPage:true});
  return p;
}
// live BEFORE
for(const [w,h,n] of [[390,844,'Z5-home-before-m'],[1440,900,'Z5-home-before-d']])
  await shot('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),w,h,`/downloads/logo/${n}.png`);
// local AFTER
for(const [w,h,n] of [[390,844,'Z5-home-after-m'],[1440,900,'Z5-home-after-d']])
  await shot('http://127.0.0.1:8099/Yoka-store/?cb='+Math.random(),w,h,`/downloads/logo/${n}.png`);
// click test locally
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:8099/Yoka-store/',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
const box=await p.evaluate(()=>{const a=document.querySelector('.rk-askcard');if(!a)return null;const r=a.getBoundingClientRect();return {y:r.top+scrollY,h:r.height,href:a.getAttribute('href'),text:a.innerText.replace(/\n/g,' | ')};});
console.log('CARD',JSON.stringify(box));
await p.evaluate(()=>document.querySelector('.rk-askcard').click());
await new Promise(r=>setTimeout(r,1500));
console.log('URL',p.url());
console.log('GREETING',await p.evaluate(()=>!!document.querySelector('.rk-cons-bubble, [class*=cons]')));
await p.screenshot({path:'/downloads/logo/Z5-click-local.png',fullPage:false});
await b.close();
