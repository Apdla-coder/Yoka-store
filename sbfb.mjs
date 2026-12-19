import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
for(const p2 of ['/shop/','/','/product/cream/']){
  const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.setViewport({width:390,height:844});
  const t0=Date.now();
  await p.goto('http://127.0.0.1:8099/Yoka-store'+p2+'?cb='+Math.random(),{waitUntil:'networkidle0'});
  const n=await p.evaluate(()=>document.querySelectorAll('.rk-gcard, .rk-ess-card, .rk-pdp, .rk-cloudgrid a').length);
  console.log(p2,'nodes',n,'ms',Date.now()-t0,'errs',errs.length?errs:'none');
  await p.close();
}
await b.close();
