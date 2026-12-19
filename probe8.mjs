import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1200,height:800});
await p.goto('http://localhost:8098/',{waitUntil:'networkidle2'});
const r=await p.evaluate(()=>[...document.querySelectorAll('.rk-ess-card')].map(c=>({st:c.getAttribute('style'),bg:getComputedStyle(c).backgroundColor})));
console.log(JSON.stringify(r,null,1));
await b.close();
