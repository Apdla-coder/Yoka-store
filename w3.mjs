import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(const w of [360,390,430]){
  const p=await b.newPage();
  await p.setViewport({width:w,height:844,isMobile:true,hasTouch:true});
  await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(1600);
  const m=await p.evaluate(()=>{
    const root=document.querySelector('.rk-h2'); const el=document.querySelector('.rk-h2-word');
    const rr=root.getBoundingClientRect(), er=el.getBoundingClientRect();
    return {vw:Math.round(rr.width), box:[Math.round(er.left),Math.round(er.right)], fs:getComputedStyle(el).fontSize, sw:el.scrollWidth, txt:el.textContent, doc:document.documentElement.scrollWidth};
  });
  console.log(w, JSON.stringify(m));
  await p.screenshot({path:`/downloads/logo/W-${w}.png`});
  await p.close();
}
await b.close();
