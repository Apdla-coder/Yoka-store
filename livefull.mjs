import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errs=[];
for (const [w,h,dsf,name] of [[390,844,2,'full-390'],[1440,900,1,'full-1440']]) {
  const p=await b.newPage();
  p.on('pageerror',e=>errs.push('PE:'+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE:'+m.text());});
  await p.setViewport({width:w,height:h,deviceScaleFactor:dsf,isMobile:w<500,hasTouch:w<500});
  await p.goto('https://apdla-coder.github.io/Yoka-store/#/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await sleep(2200);
  // reveal everything so the full-page shot isn't blank
  await p.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));} window.scrollTo(0,0); });
  await sleep(900);
  const H=await p.evaluate(()=>document.body.scrollHeight);
  await p.screenshot({path:`/downloads/logo/${name}.png`,fullPage:true});
  const fonts=await p.evaluate(()=>{const g=s=>{const e=document.querySelector(s);return e?getComputedStyle(e).fontFamily.split(',')[0]:null};
    return {h1:g('.rk-h2-title'), sub:g('.rk-h2-sub'), essH:g('.rk-ess-h'), card:g('.rk-ess-name'), price:g('.rk-ess-price'), grid:g('.yoka-name')||g('.yoka-ptitle'), foot:g('.yoka-linefoot')||g('.yoka-trust')};});
  console.log(name,'height',H,JSON.stringify(fonts));
  await p.close();
}
console.log(errs.length?('ERRORS '+errs.join(' | ')):'clean');
await b.close();
