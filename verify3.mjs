import pp from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(B+'/product/cream',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1400));
const st=async()=>p.evaluate(()=>({on:[...document.querySelectorAll('.rk-gal-frame img')].findIndex(i=>i.classList.contains('is-on')),dots:document.querySelectorAll('.rk-gal-dots button').length,arrows:document.querySelectorAll('.rk-gal-arrow').length,h:Math.round(document.querySelector('.rk-gal-frame').getBoundingClientRect().height),scrollY:Math.round(scrollY)}));
console.log('pos1',JSON.stringify(await st()));
await p.screenshot({path:'/downloads/logo/V-pdp-1.png'});
await p.evaluate(()=>document.querySelector('.rk-gal-fwd').click()); await new Promise(r=>setTimeout(r,700));
console.log('pos2',JSON.stringify(await st()));
await p.screenshot({path:'/downloads/logo/V-pdp-2.png'});
// shop grid untouched check
await p.goto(B+'/shop',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1300));
await p.screenshot({path:'/downloads/logo/V-shop.png'});
// one-photo product behaviour: serum also has 2; confirm counts per product quickly
for (const id of ['serum','blush','lipstick','perfume','balm','brush']) {
  await p.goto(B+'/product/'+id,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700));
  const c=await p.evaluate(()=>({imgs:document.querySelectorAll('.rk-gal-frame img').length,arrows:document.querySelectorAll('.rk-gal-arrow').length,h:Math.round(document.querySelector('.rk-gal-frame').getBoundingClientRect().height)}));
  console.log(id, JSON.stringify(c));
}
const d=await b.newPage(); await d.setViewport({width:1440,height:900,deviceScaleFactor:1});
await d.goto(B+'/product/cream',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1300));
await d.screenshot({path:'/downloads/logo/V-pdp-desk.png'});
await b.close();
