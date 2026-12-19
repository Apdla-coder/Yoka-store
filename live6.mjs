import puppeteer from 'puppeteer-core';
import fs from 'fs';
const base='https://apdla-coder.github.io/Yoka-store/?cb='+Date.now();
const out='/downloads/logo/live-hook-frames';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const errs=[];
// 1) recording of the opening
const p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const cdp=await p.createCDPSession(); let n=0;
cdp.on('Page.screencastFrame', async (f)=>{ fs.writeFileSync(`${out}/${String(n++).padStart(4,'0')}.jpg`, Buffer.from(f.data,'base64')); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){} });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:82,maxWidth:390,maxHeight:844,everyNthFrame:1});
await p.goto(base+'#/',{waitUntil:'domcontentloaded'});
await sleep(3400);
await cdp.send('Page.stopScreencast');
console.log('frames',n);
await p.close();
// 2) settled phone + drag
const m=await b.newPage(); m.on('pageerror',e=>errs.push(e.message)); m.on('console',x=>{if(x.type()==='error')errs.push(x.text());});
await m.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await m.goto(base+'#/',{waitUntil:'networkidle0'}); await sleep(3200);
await m.screenshot({path:'/downloads/logo/live6-home-m.png'});
const st=await m.evaluate(()=>({css:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href.split('/').pop()), js:[...document.querySelectorAll('script')].map(s=>s.src.split('/').pop()).filter(Boolean)}));
console.log('assets',JSON.stringify(st));
const box=await m.evaluate(()=>{const r=document.querySelector('.rk-hero').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
const cy=box.y+box.h*0.62;
await m.mouse.move(box.x+box.w*0.8, cy); await m.mouse.down();
for (let i=1;i<=10;i++){ await m.mouse.move(box.x+box.w*0.8-(box.w*0.5*i/10), cy+1); await sleep(16); }
await m.mouse.up(); await sleep(900);
const st2=await m.evaluate(()=>({tr:getComputedStyle(document.querySelector('.rk-track')).transform, dots:[...document.querySelectorAll('.rk-dot')].map(d=>d.getAttribute('aria-pressed')), word:document.querySelector('.rk-word').innerText.replace(/\n/g,'|'), price:document.querySelector('.rk-from').innerText}));
console.log('drag',JSON.stringify(st2));
await m.screenshot({path:'/downloads/logo/live6-drag-m.png'});
await m.close();
// 3) desktop
const d=await b.newPage(); d.on('pageerror',e=>errs.push(e.message));
await d.setViewport({width:1440,height:900,deviceScaleFactor:2});
await d.goto(base+'#/',{waitUntil:'networkidle0'}); await sleep(3200);
await d.screenshot({path:'/downloads/logo/live6-home-d.png'});
await d.close();
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
await b.close();
