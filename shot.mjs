import puppeteer from 'puppeteer-core';
const base='http://localhost:8098';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const errs=[];
async function shot(w,h,file){const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
 await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:w<600,hasTouch:w<600});
 await p.goto(base+'/#/',{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,1200));
 await p.screenshot({path:file});await p.close();}
await shot(390,844,'/downloads/logo/v5c-home-m.png');
await shot(1440,900,'/downloads/logo/v5c-home-d.png');
console.log(errs.length?errs.join(' | '):'clean');
await b.close();
