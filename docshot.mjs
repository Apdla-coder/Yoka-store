import puppeteer from 'puppeteer-core';
const B='http://localhost:8099/Yoka-store';
const P=['about','returns','shipping','faq','contact'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
for(const s of P){
  await p.goto(`${B}/${s}`,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700));
  await p.screenshot({path:`/downloads/logo/Q1-${s}.png`,fullPage:true});
}
const d=await b.newPage(); await d.setViewport({width:1440,height:900});
await d.goto(B+'/shipping',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700));
await d.screenshot({path:'/downloads/logo/Q1-desk.png'});
console.log('ok'); await b.close();
