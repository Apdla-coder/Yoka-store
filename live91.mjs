import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const shots=[['/','home'],['/shop','shop'],['/product/cream','pdp']];
for(const [W,tag] of [[390,'m'],[1440,'d']]){
  const p=await b.newPage(); await p.setViewport({width:W,height:W===390?844:900});
  for(const [path,name] of shots){
    await p.goto(B+'#'+path,{waitUntil:'networkidle0'});
    await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
    await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));}window.scrollTo(0,0);});
    await new Promise(r=>setTimeout(r,1100));
    const chk=await p.evaluate(()=>({docW:document.documentElement.scrollWidth,vw:innerWidth,
      hidden:[...document.querySelectorAll('[data-reveal]')].filter(e=>!e.className.includes('is-in')).length,
      essHidden:[...document.querySelectorAll('.rk-ess-card')].filter(c=>getComputedStyle(c).opacity!=='1').length,
      gHidden:[...document.querySelectorAll('.rk-gcard img')].filter(i=>!i.complete||!i.naturalWidth).length,
      h:document.body.scrollHeight}));
    console.log(tag,name,JSON.stringify(chk));
    await p.screenshot({path:`/downloads/logo/N9-${name}-${tag}.png`,fullPage:true});
  }
  await p.close();
}
await b.close();
