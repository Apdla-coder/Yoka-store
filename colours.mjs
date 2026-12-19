import puppeteer from 'puppeteer-core';
const B='http://localhost:8099/Yoka-store';
const ids=['cream','serum','blush','lipstick','perfume','balm','brush'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const id of ids){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(`${B}/product/${id}`,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
  const o=await p.evaluate(()=>{
    const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const c=getComputedStyle(e); return {bg:c.backgroundColor,color:c.color,bd:c.borderColor};};
    const pr=document.querySelector('.rk-product');
    return {field:getComputedStyle(pr).backgroundColor, cta:g('.rk-pg-cta'), off:g('.rk-pg-off'), struck:g('.rk-pg-price s'), varPill:g('.rk-pg-vars button[aria-pressed="true"]'), varIdle:g('.rk-pg-vars button:not([aria-pressed="true"])'), lab:g('.rk-pg-lab')};
  });
  console.log(id, JSON.stringify(o));
  await p.screenshot({path:`/downloads/logo/CO-${id}.png`});
  await p.close();
}
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2});
await q.goto(B+'/shop',{waitUntil:'networkidle0'}); await q.evaluate(()=>document.fonts.ready);
await q.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,900));
await q.screenshot({path:'/downloads/logo/CO-shop.png',fullPage:true});
await b.close();
