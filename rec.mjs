import puppeteer from 'puppeteer-core';
import fs from 'fs';
const base='http://localhost:8098';
const out='/downloads/logo/hook-frames';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1'],headless:'new'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const cdp=await p.createCDPSession();
let n=0;
cdp.on('Page.screencastFrame', async (f)=>{
  const i=n++;
  fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`, Buffer.from(f.data,'base64'));
  try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}); }catch(e){}
});
await cdp.send('Page.startScreencast',{format:'jpeg',quality:82,maxWidth:390,maxHeight:844,everyNthFrame:1});
await p.goto(base+'/#/',{waitUntil:'domcontentloaded'});
await sleep(3200);
await cdp.send('Page.stopScreencast');
console.log('frames',n);
await p.close();
await b.close();
