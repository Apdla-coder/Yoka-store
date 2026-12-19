import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,2400));
console.log(JSON.stringify(await p.evaluate(()=>{
 const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),Math.round(r.width)];};
 const im=document.querySelector('.rk-h2-slide .rk-h2-prod img');
 return {hero:q('.rk-h2'),slide:q('.rk-h2-slide'),track:q('.rk-h2-track'),prod:q('.rk-h2-prod'),img:q('.rk-h2-prod img'),src:im&&im.currentSrc.split('/').pop(),complete:im&&im.complete,nw:im&&im.naturalWidth};
})));
await b.close();
