import puppeteer from 'puppeteer-core';
const B='http://localhost:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setCacheEnabled(false); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(B+'/product/perfume',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
const o=await p.evaluate(()=>{const st=document.querySelector('.rk-pstage'),im=st.querySelector('img');
 const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
 return {stage:r(st),img:r(im),src:im.currentSrc.split('/').pop(),nw:im.naturalWidth};});
console.log(JSON.stringify(o));
await p.screenshot({path:'/downloads/logo/I1-perfume.png'});
const q=await b.newPage(); await q.setCacheEnabled(false); await q.setViewport({width:390,height:844,deviceScaleFactor:2});
await q.goto(B+'/',{waitUntil:'networkidle0'}); await q.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
const n=await q.$$eval('.rk-h2-dot',els=>els.length);
for(let i=0;i<n;i++){ await q.evaluate((i)=>document.querySelectorAll('.rk-h2-dot')[i].click(),i); await new Promise(r=>setTimeout(r,800)); await q.screenshot({path:`/downloads/logo/I1-h${i}.png`}); }
console.log('slides',n);
await b.close();
