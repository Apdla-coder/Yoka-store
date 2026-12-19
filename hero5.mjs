import puppeteer from 'puppeteer-core';
const B='http://localhost:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const W of [390,360,430]){
  const p=await b.newPage(); await p.setViewport({width:W,height:844,deviceScaleFactor:2});
  await p.goto(B+'/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
  const n=await p.$$eval('.rk-h2-dot',els=>els.length);
  for(let i=0;i<n;i++){
    await p.evaluate((i)=>{document.querySelectorAll('.rk-h2-dot')[i].click();},i);
    await new Promise(r=>setTimeout(r,900));
    await p.screenshot({path:`/downloads/logo/HR-${W}-${i}.png`});
  }
  console.log(W,'slides',n);
  await p.close();
}
await b.close();
