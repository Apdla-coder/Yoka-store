import puppeteer from 'puppeteer-core';
import fs from 'fs';
const base='https://apdla-coder.github.io/Yoka-store/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1'],headless:'new'});
const dirs=['/downloads/logo/L-drag','/downloads/logo/L-scroll'];
for(const d of dirs){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});}

async function page(w,h,touch,dsf){
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push('PE:'+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push('CE:'+m.text());});
  await p.setViewport({width:w,height:h,deviceScaleFactor:dsf,isMobile:touch,hasTouch:touch});
  await p.goto(base,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await sleep(2400);
  return p;
}

// A) 390 hero states
const p=await page(390,844,true,2);
const assets=await p.evaluate(()=>({css:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href.split('/').pop()).join(','),js:[...document.querySelectorAll('script[src]')].map(s=>s.src.split('/').pop()).join(',')}));
for(let i=0;i<5;i++){
  await p.evaluate(i=>document.querySelectorAll('.rk-h2-dot')[i].click(),i);
  await sleep(950);
  await p.screenshot({path:`/downloads/logo/L-s${i}.png`});
}
await p.evaluate(()=>document.querySelector('.rk-ess').scrollIntoView({block:'start'})); await sleep(1000);
await p.screenshot({path:'/downloads/logo/L-ess.png'});
await p.evaluate(()=>document.querySelector('.rk-edit').scrollIntoView({block:'start'})); await sleep(1000);
await p.screenshot({path:'/downloads/logo/L-edit.png'});
// fps sample during drag-ish idle (measure rAF cadence over 1s)
const fps=await p.evaluate(()=>new Promise(res=>{let n=0,t0=performance.now();const f=()=>{n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else res(n);};requestAnimationFrame(f);}));
await p.close();

// B) 1440 hero
const d=await page(1440,900,false,2);
await d.screenshot({path:'/downloads/logo/L-hero-d.png'});
await d.close();

// C) recordings at 390 (deviceScaleFactor 1)
async function rec(dir,fn){
  const r=await page(390,844,true,1);
  const cdp=await r.createCDPSession(); let n=0;
  cdp.on('Page.screencastFrame',async f=>{fs.writeFileSync(`${dir}/${String(n++).padStart(4,'0')}.jpg`,Buffer.from(f.data,'base64'));try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){}});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:390,maxHeight:844,everyNthFrame:1});
  await fn(r,cdp);
  await cdp.send('Page.stopScreencast'); console.log(dir,'frames',n); await r.close();
}
await rec('/downloads/logo/L-drag',async(r,cdp)=>{
  const box=await r.evaluate(()=>{const q=document.querySelector('.rk-h2').getBoundingClientRect();return {y:q.y,h:q.height};});
  const y=Math.round(box.y+box.h*0.55);
  const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await sleep(400);
  await touch('touchStart',330);
  for(let i=1;i<=14;i++){await touch('touchMove',330-i*22);await sleep(16);}
  await sleep(60); await touch('touchEnd',0); await sleep(1300);
  await touch('touchStart',60);
  for(let i=1;i<=10;i++){await touch('touchMove',60+i*22);await sleep(16);}
  await touch('touchEnd',0); await sleep(1300);
});
await rec('/downloads/logo/L-scroll',async(r,cdp)=>{
  for(let i=0;i<36;i++){await cdp.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:195,y:520,deltaX:0,deltaY:120});await sleep(60);}
  await sleep(900);
});
console.log(JSON.stringify({assets,fps,errs},null,1));
await b.close();
