import puppeteer from 'puppeteer-core';
const base='http://localhost:8098';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(base+'/#/',{waitUntil:'networkidle0'});
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}});
await new Promise(r=>setTimeout(r,1200));
for (const [sel,name] of [['.rk-cloud','grid'],['.rk-portraits','portraits'],['.rk-band','band']]) {
  const el=await p.$(sel);
  await el.scrollIntoView();
  await new Promise(r=>setTimeout(r,900));
  await p.screenshot({path:'/downloads/logo/v4-sec-'+name+'.png'});
}
await b.close(); console.log('ok');
