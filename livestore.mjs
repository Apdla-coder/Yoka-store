import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
let js='';
for(let i=0;i<12;i++){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.goto(B+'/shop/?cb='+Math.random(),{waitUntil:'networkidle0'});
  js=await p.evaluate(()=>[...performance.getEntriesByType('resource')].map(r=>r.name).filter(n=>/index-.*\.js/.test(n)).map(n=>n.split('/').pop()).join(','));
  await p.close();
  if(js.includes('CuezniFl')) break;
  await new Promise(r=>setTimeout(r,5000));
}
console.log('LIVE JS:',js);
for(const p2 of ['/shop/','/','/product/cream/','/consult/']){
  const p=await b.newPage(); await p.setCacheEnabled(false); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.setViewport({width:390,height:844});
  const t0=Date.now();
  await p.goto(B+p2+'?cb='+Math.random(),{waitUntil:'networkidle0'});
  const n=await p.evaluate(()=>document.querySelectorAll('.rk-gcard, .rk-ess-card, .rk-pdp, .rk-cloudgrid a').length);
  console.log(p2,'nodes',n,'ms',Date.now()-t0,'errs',errs.length?errs:'none');
  await p.close();
}
await b.close();
