import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
const g=await p.evaluate(()=>{
  const r=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {t:Math.round(b.top),b:Math.round(b.bottom),l:Math.round(b.left),r:Math.round(b.right),h:Math.round(b.height),w:Math.round(b.width)}};
  return {hero:r('.rk-h2'), img:r('.rk-h2-prod img'), copy:r('.rk-h2-copy'), word:r('.rk-h2-word'), dots:r('.rk-h2-dots'), title:r('.rk-h2-title')};
});
console.log(JSON.stringify(g,null,1));
await b.close();
