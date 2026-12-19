import puppeteer from 'puppeteer-core';
const base=process.argv[2]||'http://127.0.0.1:8099/Yoka-store';
const phrases=process.argv.slice(3);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
for(const ph of phrases){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(base+'/consult/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready);
  await p.type('input[placeholder]', ph);
  await p.click('.rk-cons-send');
  await new Promise(r=>setTimeout(r,700));
  const out=await p.evaluate(()=>{
    const bots=[...document.querySelectorAll('.rk-msg-bot')].map(e=>e.textContent.trim());
    const picks=[...document.querySelectorAll('.rk-cons-picks')].map(e=>e.innerText.split('\n')[0]);
    return {last:bots[bots.length-1]||'', picks};
  });
  console.log('=== '+ph);
  console.log('  BOT: '+out.last);
  console.log('  PICKS: '+(out.picks.join(' / ')||'—'));
  await p.close();
}
await b.close();
