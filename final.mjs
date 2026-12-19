import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const ids=['cream','serum','blush','lipstick','perfume','balm','brush'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--incognito'],headless:'new'});
for(const id of ids){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  const r=await p.goto(`${B}/product/${id}?cb=${Math.random()}`,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
  const name=await p.evaluate(()=>(document.querySelector('.rk-pg-name')?.textContent||'').trim());
  console.log(r.status(), id, name);
  await p.screenshot({path:`/downloads/logo/F94-${id}.png`});
  await p.close();
}
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2});
const rs=await q.goto(B+'/shop?cb='+Math.random(),{waitUntil:'networkidle0'}); await q.evaluate(()=>document.fonts.ready);
await q.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
await new Promise(r=>setTimeout(r,900));
console.log(rs.status(),'shop');
await q.screenshot({path:'/downloads/logo/F94-shop.png',fullPage:true});
await b.close();
