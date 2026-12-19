import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [w,h,n] of [[390,844,'Z5-live-m'],[1440,900,'Z5-live-d']]){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:w,height:h,deviceScaleFactor:2});
  await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
  const info=await p.evaluate(()=>{
    const a=document.querySelector('.rk-askcard');
    const cs=a?getComputedStyle(a):null;
    const css=[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href.split('/').pop());
    return {href:a&&a.getAttribute('href'), text:a&&a.innerText.replace(/\n/g,' | '), bg:cs&&cs.backgroundColor, radius:cs&&cs.borderRadius, maxw:cs&&cs.maxWidth, css};
  });
  console.log(w, JSON.stringify(info));
  await p.screenshot({path:`/downloads/logo/${n}.png`,fullPage:true});
  if(w===390){
    await p.evaluate(()=>document.querySelector('.rk-askcard').scrollIntoView({block:'center'}));
    await new Promise(r=>setTimeout(r,600));
    await p.screenshot({path:'/downloads/logo/Z5-live-card-m.png'});
    await p.evaluate(()=>document.querySelector('.rk-askcard').click());
    await new Promise(r=>setTimeout(r,1800));
    console.log('CLICKURL',p.url());
    console.log('CONS',await p.evaluate(()=>{const el=document.querySelector('.rk-cons-log, .rk-cons');return el?el.innerText.slice(0,90).replace(/\n/g,' | '):'none';}));
    await p.screenshot({path:'/downloads/logo/Z5-live-click.png'});
  }
  await p.close();
}
await b.close();
