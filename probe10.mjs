import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1200,height:800});
await p.goto('http://localhost:8099/?y=2',{waitUntil:'networkidle2'});
console.log(await p.evaluate(()=>({n:document.querySelectorAll('.rk-ess-card').length,
 h:document.querySelector('.rk-ess-card').outerHTML.slice(0,300),
 attrs:[...document.querySelector('.rk-ess-card').attributes].map(a=>a.name+'='+a.value)})));
await b.close();
