import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
const out=await p.evaluate(()=>{
  const words=['ترطيب','إشراق','نضارة','توهّج','انتعاش'];
  const host=document.createElement('div');
  host.style.cssText='position:fixed;left:-9999px;top:0;font-family:Alexandria;font-weight:900;font-size:100px;white-space:nowrap;';
  document.body.appendChild(host);
  return words.map(w=>{host.textContent=w; return [w, host.getBoundingClientRect().width];});
});
console.log(JSON.stringify(out));
await b.close();
