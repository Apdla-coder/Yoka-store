import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1200));
await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:'/downloads/logo/L9-home-d2.png',fullPage:true});
await b.close();
