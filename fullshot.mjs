import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.goto(process.env.U||'https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle2'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1200));
const H=await p.evaluate(()=>document.body.scrollHeight);
const step=900; let n=0;
for(let y=0;y<H;y+=step){
  await p.evaluate((yy)=>window.scrollTo(0,yy),y);
  await new Promise(r=>setTimeout(r,450));
  await p.screenshot({path:`/downloads/logo/P${n}.png`}); n++;
}
console.log('chunks',n,'H',H);
await b.close();
