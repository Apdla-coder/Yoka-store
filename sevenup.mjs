import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const P=['cream','serum','blush','lipstick','perfume','balm','brush'];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2}); await p.setCacheEnabled(false);
for(const s of P){
  await p.goto(B+'/product/'+s+'?cb='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1100));
  const el=await p.$('.rk-pstage'); 
  if(el) await el.screenshot({path:`/downloads/logo/L1-p-${s}.png`}); else await p.screenshot({path:`/downloads/logo/L1-p-${s}.png`});
}
await b.close(); console.log('ok');
