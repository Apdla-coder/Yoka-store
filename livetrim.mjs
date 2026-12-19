import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140));});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,140)));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle2'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1600));
const shot=async(n)=>{await p.screenshot({path:'/downloads/logo/'+n+'.png'});};
await shot('C1-slide1');
const info=await p.evaluate(()=>{
  const w=document.querySelectorAll('.rk-h2-word');
  return {words:[...w].map(e=>e.textContent.trim()), trims:document.querySelectorAll('.rk-trim').length,
    santa:document.querySelectorAll('.rk-trim-santa').length, gift:document.querySelectorAll('.rk-trim-gift').length,
    tree:document.querySelectorAll('.rk-trim-tree').length};
});
console.log('LIVE', JSON.stringify(info), 'ERR', JSON.stringify(errs));
// go to the second slide
const dots=await p.$$('.rk-h2-dot');
console.log('dots', dots.length);
if(dots.length>1){ await dots[1].click(); await new Promise(r=>setTimeout(r,1400)); await shot('C2-slide2'); }
await b.close();
