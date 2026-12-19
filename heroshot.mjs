import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(process.env.U||'http://127.0.0.1:8099/Yoka-store/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1400));
await p.screenshot({path:'/downloads/chars/H0.png'});
const box=await p.evaluate(()=>{const s=document.querySelector('.rk-h2')||document.querySelector('section'); const r=s.getBoundingClientRect();
 const parts={}; for (const c of ['.rk-h2-copy','.rk-h2-word','.rk-h2-prod','.rk-h2-cta','.rk-h2-price']) {const e=document.querySelector(c); if(e){const b=e.getBoundingClientRect(); parts[c]=[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)];}}
 return {hero:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], parts};});
console.log(JSON.stringify(box));
await b.close();
