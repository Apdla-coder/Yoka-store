import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1800));
await p.screenshot({path:'/downloads/logo/REST-m.png'});
const m=await p.evaluate(()=>{const h=document.querySelector('.rk-head');const t=document.querySelector('.rk-h2-title');return {cls:h.className, hb:Math.round(h.getBoundingClientRect().bottom), tt:Math.round(t.getBoundingClientRect().top), pos:getComputedStyle(h).position};});
console.log(JSON.stringify(m));
await b.close();
