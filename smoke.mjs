import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[]; const p=await b.newPage();
p.on('pageerror',e=>errs.push('PE:'+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE:'+m.text());});
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'});
await sleep(1500);
// tap a card
await p.evaluate(()=>document.querySelectorAll('.rk-ess-card')[0].click());
await sleep(900);
const prod=await p.evaluate(()=>({hash:location.hash,h1:document.querySelector('h1')?.textContent?.trim().slice(0,40),pill:document.querySelector('.rk-pill')?.textContent?.trim()}));
await p.screenshot({path:'/downloads/logo/v7-prod.png'});
// add to cart via pill
const clicked=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,.rk-pill,a')].find(x=>/أضف|اشتري|السلة/.test(x.textContent||''));if(b){b.click();return b.textContent.trim().slice(0,20);}return null;});
await sleep(800);
await p.goto('http://localhost:8098/#/cart',{waitUntil:'networkidle0'}); await sleep(900);
const cart=await p.evaluate(()=>({items:document.querySelectorAll('.rk-ci').length, txt:document.body.innerText.replace(/\s+/g,' ').slice(0,120)}));
await p.screenshot({path:'/downloads/logo/v7-cart.png'});
console.log(JSON.stringify({prod,clicked,cart,errs},null,1));
await b.close();
