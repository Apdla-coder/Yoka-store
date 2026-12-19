import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1200,height:800});
await p.goto('http://localhost:8099/?x=1',{waitUntil:'networkidle2'});
console.log(await p.evaluate(()=>({js:[...document.querySelectorAll('script')].map(s=>s.src).join(','),html:document.querySelector('.rk-ess-card')?.outerHTML.slice(0,140)})));
await b.close();
