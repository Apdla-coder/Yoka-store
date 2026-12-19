import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8099/Yoka-store/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,100));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,400));});
await p.screenshot({path:'/downloads/chars/F2-home.png',fullPage:true});
// band close-up
const el=await p.evaluate(()=>{const e=document.querySelector('.rk-win.is-xmas'); const r=e.getBoundingClientRect(); return {y:r.top+window.scrollY, h:r.height};});
await p.evaluate(y=>window.scrollTo(0,y-40), el.y);
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/chars/F2-band.png'});
console.log('band', JSON.stringify(el));
await b.close();
