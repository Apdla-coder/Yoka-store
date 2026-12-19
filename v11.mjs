import puppeteer from 'puppeteer-core';
const B='http://localhost:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const id of ['perfume','blush','cream']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(`${B}/product/${id}`,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
  await p.screenshot({path:`/downloads/logo/H1-${id}.png`});
  await p.close();
}
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2});
await q.goto(B+'/shop',{waitUntil:'networkidle0'}); await q.evaluate(()=>document.fonts.ready);
await q.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,900));
await q.screenshot({path:'/downloads/logo/H1-shop.png',fullPage:true});
await b.close();
