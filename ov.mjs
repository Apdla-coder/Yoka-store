import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
for(const u of ['#/product/perfume','#/']){
  await p.goto('http://localhost:8098/'+u,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
  const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth,bad=[];document.querySelectorAll('*').forEach(el=>{const r=el.getBoundingClientRect();if(r.width>0&&(r.right>W+1.5))bad.push({c:(el.className||'').toString().slice(0,34),t:el.tagName,r:Math.round(r.right)});});return {W,sw:document.documentElement.scrollWidth,bad:bad.slice(0,8)};});
  console.log(u, JSON.stringify(o));
}
await b.close();
