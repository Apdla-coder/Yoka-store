import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
for (const W of [1440,390]){
const p=await b.newPage(); await p.setViewport({width:W,height:900});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
const out=await p.evaluate(()=>{
  const heads=[...document.querySelectorAll('.rk-h3,.rk-h2')].map(h=>h.textContent.trim().slice(0,20));
  // find the essentials row: the element after the essentials heading
  const h=[...document.querySelectorAll('*')].find(e=>e.textContent.trim().startsWith('خمسة أساسيات')&&e.children.length===0);
  const sec=h?h.closest('section,div'):null;
  const row=document.querySelector('.rk-essrow')||document.querySelector('.rk-cloudgrid');
  const r=(e)=>{if(!e)return null;const b=e.getBoundingClientRect();return {cls:e.className,w:Math.round(b.width),h:Math.round(b.height),x:Math.round(b.x),y:Math.round(b.y),ov:getComputedStyle(e).overflow,disp:getComputedStyle(e).display,op:getComputedStyle(e).opacity,vis:getComputedStyle(e).visibility}};
  const cards=row?[...row.children].map(r):[];
  return {W:innerWidth,heads,row:r(row),cardN:cards.length,cards:cards.slice(0,6),sec:r(sec),html:row?row.outerHTML.slice(0,400):null};
});
console.log(JSON.stringify(out,null,1));
await p.close();
}
await b.close();
