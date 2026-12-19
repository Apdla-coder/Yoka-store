import puppeteer from 'puppeteer-core';
const base='https://apdla-coder.github.io/Yoka-store/';
const cb=Date.now();
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const errs=[];
async function shot(w,h,file){const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
 await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:w<600,hasTouch:w<600});
 await p.goto(base+'?cb='+cb+'#/',{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,1500));
 const css=await p.evaluate(()=>{const l=[...document.querySelectorAll('link[rel=stylesheet]')].map(x=>x.href);const w=document.querySelector('.rk-word');const s=getComputedStyle(w);return {css:l,fs:s.fontSize,z:s.zIndex};});
 console.log(file,JSON.stringify(css));
 await p.screenshot({path:file});await p.close();}
await shot(390,844,'/downloads/logo/v5-live-home-m.png');
await shot(1440,900,'/downloads/logo/v5-live-home-d.png');
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
await b.close();
