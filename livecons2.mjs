import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
// wait for the new bundle
let js='';
for(let i=0;i<15;i++){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.goto(B+'/consult/?cb='+Math.random(),{waitUntil:'networkidle0'});
  js=await p.evaluate(()=>[...performance.getEntriesByType('resource')].map(r=>r.name).filter(n=>/index-.*\.js/.test(n)).map(n=>n.split('/').pop()).join(','));
  await p.close();
  if(js.includes('CS6TbdXQ')) break;
  await new Promise(r=>setTimeout(r,5000));
}
console.log('LIVE JS:',js);
const cases=[
  ['عندي قشرة في شعري كثيرة وهرش','A1-hair'],
  ['عندي مسام واسعة ورؤوس سودة','A2-pores'],
  ['بشرتي وحشة','A3-thin'],
];
for(const [ph,name] of cases){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(B+'/consult/?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
  const t0=Date.now();
  await p.type('input[placeholder]', ph);
  await p.click('.rk-cons-send');
  await p.waitForFunction(()=>document.querySelectorAll('.rk-msg-bot').length>1,{timeout:5000});
  const ms=Date.now()-t0;
  await new Promise(r=>setTimeout(r,700));
  const out=await p.evaluate(()=>({
    bots:[...document.querySelectorAll('.rk-msg-bot')].map(e=>e.textContent.trim()),
    picks:[...document.querySelectorAll('.rk-cons-picks')].length,
  }));
  console.log('=== '+ph+'  ('+ms+'ms)');
  console.log('  '+out.bots.slice(1).join('\n  '));
  console.log('  cards: '+out.picks);
  await p.screenshot({path:`/downloads/logo/${name}.png`});
  await p.close();
}
await b.close();
