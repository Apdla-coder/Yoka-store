import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,160));});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,160)));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle2'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
const info=await p.evaluate(()=>({snow:document.querySelectorAll('.rk-snow i').length,
  pine:document.querySelectorAll('.rk-xmas-pine').length,
  win:!!document.querySelector('.rk-win'), xmasWin:!!document.querySelector('.rk-win.is-xmas'),
  winTitle:document.querySelector('.rk-win h2, .rk-win-title')?.textContent||'',
  gifts:document.querySelectorAll('.rk-win-card').length}));
console.log('LIVE',JSON.stringify(info),'ERRS',JSON.stringify(errs));
await p.screenshot({path:'/downloads/logo/L1-live-hero.png'});
const y=await p.evaluate(()=>{const e=document.querySelector('.rk-win');return e?e.getBoundingClientRect().top+window.scrollY:null;});
console.log('Y',y);
if(y){await p.evaluate(yy=>window.scrollTo(0,yy-140),y);await new Promise(r=>setTimeout(r,600));await p.screenshot({path:'/downloads/logo/L2-live-band.png'});}
await b.close();
