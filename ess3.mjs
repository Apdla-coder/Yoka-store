import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
for(const W of [1440,390]){
const p=await b.newPage(); await p.setViewport({width:W,height:900});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>window.scrollTo(0,700)); await new Promise(r=>setTimeout(r,1600));
const o=await p.evaluate(()=>{
  const row=document.querySelector('.rk-ess-row');
  const cs=getComputedStyle(row);
  const cards=[...row.children].map(c=>{const b=c.getBoundingClientRect();const s=getComputedStyle(c);return{in:c.className.includes('is-in'),op:s.opacity,tr:s.transform,x:Math.round(b.x),w:Math.round(b.width),h:Math.round(b.height),vis:s.visibility}});
  return {W:innerWidth,row:{w:Math.round(row.getBoundingClientRect().width),h:Math.round(row.getBoundingClientRect().height),ovx:cs.overflowX,disp:cs.display,gap:cs.gap,cols:cs.gridTemplateColumns,sw:row.scrollWidth,cw:row.clientWidth},cards};
});
console.log(JSON.stringify(o,null,1));
await p.close();
}
await b.close();
