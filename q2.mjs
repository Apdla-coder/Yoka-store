import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('https://apdla-coder.github.io/Yoka-store/#/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,2400));
const sizes=await p.evaluate(()=>[...document.querySelectorAll('.rk-h2-word')].map(w=>[w.textContent,getComputedStyle(w).fontSize,Math.round(w.getBoundingClientRect().width)]));
for (const i of [0,1,2,3,4]) { await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(), i); await new Promise(r=>setTimeout(r,850)); await p.screenshot({path:`/downloads/logo/Q-${i}.png`}); }
console.log(JSON.stringify({sizes,errs}));
await b.close();
