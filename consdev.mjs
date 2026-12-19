import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/downloads/yoka-standalone/docs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((req,res)=>{
  let u=decodeURIComponent(req.url.split('?')[0]);
  if(u.startsWith('/Yoka-store'))u=u.slice('/Yoka-store'.length);
  if(u===''||u==='/')u='/index.html';
  let f=path.join(ROOT,u);
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f=f+'.html';
  if(!fs.existsSync(f)){res.writeHead(404,{'content-type':'text/html'});res.end(fs.readFileSync(path.join(ROOT,'404.html')));return;}
  res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});
  res.end(fs.readFileSync(f));
});
await new Promise(r=>srv.listen(8099,'127.0.0.1',r));
const B='http://127.0.0.1:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(B+'/consult',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
await p.screenshot({path:'/downloads/logo/C1-greet.png'});
// typed concern
await p.type('.rk-cons-input','بشرتي جافة جدا وبتقشر');
await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/logo/C2-answer.png'});
const after=await p.evaluate(()=>[...document.querySelectorAll('.rk-msg')].map(m=>m.textContent));
const cards=await p.$$eval('.rk-cons-card .rk-cons-name',els=>els.map(e=>e.textContent));
console.log('MSGS',JSON.stringify(after,null,1));
console.log('CARDS',cards);
// add to cart
await p.click('.rk-cons-add'); await new Promise(r=>setTimeout(r,300));
console.log('ADD', await p.$eval('.rk-cons-add',e=>e.textContent+'|'+e.dataset.on));
// clarify
await p.type('.rk-cons-input','ازيك');
await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,300));
console.log('LAST', await p.evaluate(()=>[...document.querySelectorAll('.rk-msg')].pop().textContent));
// reset then shortcut
await p.click('.rk-cons-reset'); await new Promise(r=>setTimeout(r,300));
await p.click('.rk-cons-shortcut'); await new Promise(r=>setTimeout(r,300));
await p.screenshot({path:'/downloads/logo/C3-sheet1.png'});
console.log('SHEET', await p.evaluate(()=>({q:document.querySelector('.rk-cons-q').textContent,opts:[...document.querySelectorAll('.rk-cons-opt')].map(o=>o.textContent)})));
await p.click('.rk-cons-opt'); await new Promise(r=>setTimeout(r,250));
await p.screenshot({path:'/downloads/logo/C4-sheet2.png'});
await p.evaluate(()=>[...document.querySelectorAll('.rk-cons-opt')][2].click()); await new Promise(r=>setTimeout(r,250));
await p.screenshot({path:'/downloads/logo/C5-sheet3.png'});
await p.evaluate(()=>[...document.querySelectorAll('.rk-cons-opt')][0].click()); await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:'/downloads/logo/C6-result.png'});
console.log('AFTER-SHEET', await p.evaluate(()=>[...document.querySelectorAll('.rk-msg')].map(m=>m.textContent)));
console.log('RESULT CARDS', await p.$$eval('.rk-cons-card .rk-cons-name',els=>els.map(e=>e.textContent)));
await b.close(); srv.close();
