import puppeteer from 'puppeteer-core';
const base = process.env.U || 'http://127.0.0.1:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,100))}); p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,100)));
const pages=[['home','/'],['shop','/shop'],['pdp','/product/serum'],['cart','/cart'],['wishlist','/wishlist'],['checkout','/checkout']];
for (const [name,u] of pages) {
  errs.length=0;
  await p.goto(base+u+'?cb='+Math.random(),{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:`/downloads/chars/V-${name}.png`});
  const info=await p.evaluate(()=>({xmas:!!document.querySelector('.rk-route.is-xmas'), snow:document.querySelectorAll('.rk-snow-fixed i').length, h:document.body.scrollHeight}));
  console.log(name, JSON.stringify(info), 'errs', errs.length);
}
await b.close();
