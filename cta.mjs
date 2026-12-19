import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const id of ['blush','serum']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto('http://localhost:8098/#/product/'+id,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700));
  const el=await p.$('.rk-pg-cta'); await el.screenshot({path:`/downloads/logo/CTA-${id}.png`});
  await p.close();
}
await b.close();
