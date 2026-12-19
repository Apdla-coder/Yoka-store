import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [W,tag,ids] of [[390,'m',['cream','lipstick']],[1440,'d',['cream']]]){
  for(const id of ids){
    const p=await b.newPage(); await p.setCacheEnabled(false);
    await p.setViewport({width:W,height:W>=900?900:844,deviceScaleFactor:2});
    await p.goto(`${B}/product/${id}/?cb=${Math.random()}`,{waitUntil:'networkidle0'});
    await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
    await p.screenshot({path:`/downloads/logo/Z2-${id}-top-${tag}.png`});
    await p.evaluate(()=>window.scrollTo(0,520)); await new Promise(r=>setTimeout(r,400));
    await p.screenshot({path:`/downloads/logo/Z2-${id}-specs-${tag}.png`});
    await p.close();
  }
}
await b.close();
