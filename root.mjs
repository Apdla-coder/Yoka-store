import pp from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store/';
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for (const [w,h,n] of [[390,844,'N-root-390'],[1440,900,'N-root-1440']]) {
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor: w<500?2:1});
  await p.goto(B+'?cold='+Date.now(),{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1400));
  const info=await p.evaluate(()=>({title:document.title,url:location.pathname,h1:(document.querySelector('h1')||{}).innerText||'',has404:!!document.querySelector('.rk-nf'),hasHero:!!document.querySelector('.rk-hero,.hero,[class*=hero]'),links:document.querySelectorAll('a').length}));
  console.log(n, JSON.stringify(info));
  await p.screenshot({path:'/downloads/logo/'+n+'.png'});
  await p.close();
}
await b.close();
