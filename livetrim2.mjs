import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140));});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,140)));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle2'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
await p.screenshot({path:'/downloads/logo/C1-slide1.png'});
for (const [i,n] of [[1,'C2-slide2'],[3,'C4-slide4']]) {
  await p.evaluate((k)=>document.querySelectorAll('.rk-h2-dot')[k].click(), i);
  await new Promise(r=>setTimeout(r,1500));
  await p.screenshot({path:'/downloads/logo/'+n+'.png'});
}
console.log('ERR', JSON.stringify(errs));
await b.close();
