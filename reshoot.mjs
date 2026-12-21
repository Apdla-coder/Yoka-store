import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,90))}); p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,90)));
for (const [n,u] of [['checkout','/checkout'],['wishlist','/wishlist']]) {
  await p.goto('https://apdla-coder.github.io/Yoka-store'+u+'?cb='+Math.random(),{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:`/downloads/chars/L2-${n}.png`, fullPage:true});
  const v=await p.evaluate(()=>{const r=document.querySelector('.rk-route'); const b=r.getBoundingClientRect(); return {route:Math.round(b.height), body:document.body.scrollHeight, vh:innerHeight};});
  console.log(n, JSON.stringify(v), 'errs', errs.length, errs.slice(0,2));
}
await b.close();
