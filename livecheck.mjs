import puppeteer from 'puppeteer-core';
const base='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,90))}); p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,90)));
const pages=[['home','/'],['shop','/shop'],['pdp','/product/serum'],['cart','/cart'],['wishlist','/wishlist'],['checkout','/checkout'],['admin','/admin']];
for (const [name,u] of pages) {
  errs.length=0;
  await p.goto(base+u+'?cb='+Math.random(),{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1600));
  if (name!=='admin') await p.screenshot({path:`/downloads/chars/L-${name}.png`});
  const info=await p.evaluate(()=>{
    const img=[...document.images].find(i=>/mascot-/.test(i.src));
    return {xmas:!!document.querySelector('.rk-route.is-xmas'), snow:document.querySelectorAll('.rk-snow-fixed i').length,
      mascot: img? img.naturalWidth : null, h:document.body.scrollHeight};
  });
  console.log(name, JSON.stringify(info), 'errs', errs.length, errs.slice(0,2));
}
// reduced motion check
await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
await p.goto(base+'/?cb='+Math.random(),{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,800));
const rm=await p.evaluate(()=>{const i=document.querySelector('.rk-snow-fixed i'); return i?getComputedStyle(i).animationName:'none';});
console.log('reduced-motion animation-name:', rm);
await b.close();
