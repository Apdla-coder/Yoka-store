import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true});
await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1500));
const r=await p.evaluate(()=>[...document.querySelectorAll('.rk-gcard-img img')].map(i=>({src:i.currentSrc.split('/').pop(), c:i.complete, w:i.naturalWidth, op:getComputedStyle(i).opacity, bl:getComputedStyle(i).mixBlendMode, h:Math.round(i.getBoundingClientRect().height)})));
console.log(JSON.stringify(r,null,0));
await b.close();
