import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140));});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,140)));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
for (const u of ['/admin','/shop','/product/serum','/cart','/wishlist','/checkout']) {
  errs.length=0;
  await p.goto('https://apdla-coder.github.io/Yoka-store'+u+'?cb='+Math.random(),{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,900));
  const t=await p.evaluate(()=>document.body.innerText.length);
  console.log(u, 'len', t, 'errs', JSON.stringify(errs));
}
await b.close();
