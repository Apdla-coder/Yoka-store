import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/downloads/yoka-standalone/docs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u.startsWith('/Yoka-store'))u=u.slice('/Yoka-store'.length);if(u===''||u==='/')u='/index.html';let f=path.join(ROOT,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f=f+'.html';if(!fs.existsSync(f)){res.writeHead(404);res.end('x');return;}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(f));});
await new Promise(r=>srv.listen(8099,'127.0.0.1',r));
const B='http://127.0.0.1:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const errs=[];
for(const combo of [[0,1,0],[3,1,2],[0,0,0]]){
  const p=await b.newPage(); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
  await p.setViewport({width:390,height:844});
  await p.goto(B+'/consult',{waitUntil:'networkidle0'});
  await p.click('.rk-cons-shortcut'); await new Promise(r=>setTimeout(r,200));
  for(const i of combo){ await p.evaluate(i=>document.querySelectorAll('.rk-cons-opt')[i].click(),i); await new Promise(r=>setTimeout(r,200)); }
  await new Promise(r=>setTimeout(r,300));
  const out=await p.evaluate(()=>({last:[...document.querySelectorAll('.rk-msg')].slice(-2).map(m=>m.textContent),cards:[...document.querySelectorAll('.rk-cons-name')].map(e=>e.textContent)}));
  console.log('combo',combo.join('-'),'\n ',out.last.join(' | '),'\n  cards:',out.cards.join(', '));
  await p.close();
}
console.log('console errors:',errs.length?errs:'none');
await b.close(); srv.close();
