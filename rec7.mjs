import puppeteer from 'puppeteer-core';
import fs from 'fs';
const base='http://localhost:8098';
const outD='/downloads/logo/rec-drag', outS='/downloads/logo/rec-scroll';
for (const d of [outD,outS]) { fs.rmSync(d,{recursive:true,force:true}); fs.mkdirSync(d,{recursive:true}); }
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const errs=[];

async function rec(dir, fn){
  const p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const cdp=await p.createCDPSession(); let n=0;
  cdp.on('Page.screencastFrame', async (f)=>{ fs.writeFileSync(`${dir}/${String(n++).padStart(4,'0')}.jpg`, Buffer.from(f.data,'base64')); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){} });
  await p.goto(base+'/#/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready);
  await sleep(1600);
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:390,maxHeight:844,everyNthFrame:1});
  await fn(p, cdp);
  await cdp.send('Page.stopScreencast');
  console.log(dir,'frames',n);
  await p.close();
}

// 1) touch drag across the hero
await rec(outD, async (p, cdp) => {
  const box=await p.evaluate(()=>{const r=document.querySelector('.rk-h2').getBoundingClientRect();return {y:r.y,h:r.height};});
  const y=Math.round(box.y+box.h*0.55);
  const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await sleep(300);
  await touch('touchStart',330);
  for(let i=1;i<=14;i++){ await touch('touchMove',330-i*22); await sleep(16); }
  await sleep(60);
  await touch('touchEnd',0);
  await sleep(1200);
  // and back
  await touch('touchStart',60);
  for(let i=1;i<=10;i++){ await touch('touchMove',60+i*22); await sleep(16); }
  await touch('touchEnd',0);
  await sleep(1200);
});

// 2) scroll from hero to editorial
await rec(outS, async (p, cdp) => {
  for (let i=0;i<36;i++){ await cdp.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:195,y:500,deltaX:0,deltaY:120}); await sleep(60); }
  await sleep(900);
});
console.log(errs.length?('ERRORS: '+errs.join(' | ')):'clean');
await b.close();
