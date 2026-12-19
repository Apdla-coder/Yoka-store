import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const W of [1440,900,390,360]){
  const p=await b.newPage(); await p.setViewport({width:W,height:W>=900?900:844});
  await p.goto('http://localhost:8098/#/product/cream',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
  await new Promise(r=>setTimeout(r,900));
  const o=await p.evaluate(()=>{
    const prod=document.querySelector('.rk-product'), st=document.querySelector('.rk-pstage'), pg=document.querySelector('.rk-pg'), nm=document.querySelector('.rk-pg-name');
    const r=e=>{const b=e.getBoundingClientRect();return {x:Math.round(b.x),w:Math.round(b.width),h:Math.round(b.height),y:Math.round(b.y)}};
    return {docW:document.documentElement.scrollWidth,vw:innerWidth,
      prod:r(prod),stage:r(st),pg:r(pg),name:r(nm),
      nameOverflow: nm.scrollWidth>nm.clientWidth+1,
      cols:getComputedStyle(prod).gridTemplateColumns, areas:getComputedStyle(prod).gridTemplateAreas,
      h:document.body.scrollHeight};
  });
  console.log(W,JSON.stringify(o));
  await p.screenshot({path:`/downloads/logo/P92-${W}.png`,fullPage:true});
  await p.close();
}
await b.close();
