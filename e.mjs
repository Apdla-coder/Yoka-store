import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage(); const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text());});
await p.goto('http://localhost:8098/#/',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1500));
console.log(JSON.stringify({errs,body:"x", len: await p.evaluate(()=>document.body.innerHTML.length)}));
await b.close();
