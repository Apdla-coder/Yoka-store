import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,2200));
for (const i of [0,4]) { await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(), i); await new Promise(r=>setTimeout(r,900)); await p.screenshot({path:`/downloads/logo/Q-${i}.png`}); }
await b.close();
