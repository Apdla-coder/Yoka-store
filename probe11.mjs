import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1200,height:800});
await p.goto('http://localhost:8099/?z=3',{waitUntil:'networkidle2'});
console.log(await p.evaluate(()=>({rev:document.querySelectorAll('[data-reveal]').length,
 hero:document.querySelectorAll('.rk-h2-slide').length,
 heroStyle:document.querySelector('.rk-h2-slide')?.getAttribute('style'),
 scripts:[...document.querySelectorAll('script[src]')].map(s=>s.src)})));
await b.close();
