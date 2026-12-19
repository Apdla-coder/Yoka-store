import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setCacheEnabled(false);
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(B+'/?cb='+Math.random(),{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1200));
const n=await p.$$eval('.rk-h2-dot',els=>els.length);
console.log('dots',n);
for(let i=0;i<n;i++){
  await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(),i);
  await new Promise(r=>setTimeout(r,900));
  await p.screenshot({path:`/downloads/logo/Z3-home-${i}.png`});
}
await b.close();
