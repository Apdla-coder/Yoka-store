import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.goto('http://localhost:8099/Yoka-store/',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,600));
console.log('home hrefs', JSON.stringify(await p.evaluate(()=>({
  shopLink:document.querySelector('a[href*="/shop"]')?.getAttribute('href'),
  tile:[...document.querySelectorAll('.rk-gcard')].slice(0,2).map(a=>a.getAttribute('href')),
  ess:[...document.querySelectorAll('.rk-ess-card')].slice(0,2).map(a=>a.getAttribute('href')),
  hero:document.querySelector('.rk-h2-pill')?.getAttribute('href')}))));
// client-side nav: click the shop link, check URL + page
await p.evaluate(()=>{const a=document.querySelector('a[href$="/shop"]'); a.click();});
await new Promise(r=>setTimeout(r,700));
console.log('after click', JSON.stringify(await p.evaluate(()=>({url:location.pathname+location.hash, title:(document.querySelector('.rk-shop-h')?.textContent||'').trim()}))));
// back button
await p.goBack(); await new Promise(r=>setTimeout(r,500));
console.log('after back', JSON.stringify(await p.evaluate(()=>({url:location.pathname+location.hash}))));
// legacy hash route, cold
const q=await b.newPage(); await q.setViewport({width:390,height:844});
await q.goto('http://localhost:8099/Yoka-store/#/shop',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,600));
console.log('hash route', JSON.stringify(await q.evaluate(()=>({title:(document.querySelector('.rk-shop-h')?.textContent||'').trim()}))));
await b.close();
