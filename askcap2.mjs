import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [w,h,n] of [[390,844,'Z5-home-after-m'],[1440,900,'Z5-home-after-d']]){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:w,height:h,deviceScaleFactor:2});
  await p.goto('http://127.0.0.1:8099/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:`/downloads/logo/${n}.png`,fullPage:true});
  await p.close();
}
await b.close();
