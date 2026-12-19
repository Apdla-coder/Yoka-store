import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1200,height:800});
p.on('console',m=>console.log('CONSOLE:',m.text().slice(0,200)));
await p.goto('http://localhost:8099/?w=4',{waitUntil:'networkidle2'});
console.log(await p.evaluate(()=>({
 revNodes:[...document.querySelectorAll('[data-reveal]')].map(n=>n.className),
 hasHead:!!document.querySelector('.rk-ess-head'),
 sw:!!navigator.serviceWorker?.controller,
 cssHref:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href),
 meta:[...document.querySelectorAll('meta[http-equiv]')].map(m=>m.httpEquiv+':'+m.content.slice(0,80)),
 testStyle:(()=>{const d=document.createElement('div');d.style.background='red';document.body.append(d);return d.getAttribute('style');})()
})));
await b.close();
