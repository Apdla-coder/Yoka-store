import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setCacheEnabled(false); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:390,height:844});
let js='';
for(let i=0;i<10;i++){ await p.goto(B+'/?cb='+Math.random(),{waitUntil:'networkidle0'}); js=await p.evaluate(()=>[...performance.getEntriesByType('resource')].map(r=>r.name).filter(n=>/index-.*\.js/.test(n)).map(n=>n.split('/').pop()).join(',')); if(js.includes('Bcn4h4u6')) break; await new Promise(r=>setTimeout(r,5000)); }
console.log('JS',js);
const order=await p.evaluate(()=>[...document.querySelectorAll('.rk-h2,.rk-ask,.rk-ess,.rk-edit,.rk-cloud,.rk-sealband,.rk-trust,.rk-hcards')].map(e=>e.className.split(' ')[0]));
console.log('home blocks',JSON.stringify(order));
await p.goto(B+'/admin/?cb='+Math.random(),{waitUntil:'networkidle0'});
console.log('admin form',await p.evaluate(()=>!!document.querySelector('.rk-adm-card form')));
await p.goto(B+'/shop/?cb='+Math.random(),{waitUntil:'networkidle0'});
console.log('shop cards',await p.evaluate(()=>document.querySelectorAll('.rk-gcard').length));
console.log('errs',errs.slice(0,3));
await b.close();
