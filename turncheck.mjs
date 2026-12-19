import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[]; const p=await b.newPage();
p.on('pageerror',e=>errs.push('PE:'+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE:'+m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready); await sleep(2500);
const info=await p.evaluate(()=>{
  const w=document.querySelector('.rk-h2-slide .rk-h2-word');
  const im=document.querySelector('.rk-h2-slide .rk-h2-prod img');
  const pr=im.getBoundingClientRect(), wr=w.getBoundingClientRect();
  return {word:w.textContent, fs:getComputedStyle(w).fontSize, wordBox:[Math.round(wr.left),Math.round(wr.top),Math.round(wr.width),Math.round(wr.height)],
          prodBox:[Math.round(pr.left),Math.round(pr.top),Math.round(pr.width),Math.round(pr.height)], src:im.currentSrc.split('/').pop()};
});
const shots=[];
for (let k=0;k<4;k++){ await p.screenshot({path:`/downloads/logo/T-${k}.png`, clip:{x:0,y:104,width:390,height:740}}); shots.push(await p.evaluate(()=>document.querySelector('.rk-h2-slide .rk-h2-prod img').currentSrc.split('/').pop())); await sleep(1600); }
console.log(JSON.stringify({info,shots,errs},null,1));
await b.close();
