import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/downloads/yoka-standalone/docs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u.startsWith('/Yoka-store'))u=u.slice('/Yoka-store'.length);if(u===''||u==='/')u='/index.html';let f=path.join(ROOT,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f=f+'.html';if(!fs.existsSync(f)){res.writeHead(404);res.end('x');return;}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(f));});
await new Promise(r=>srv.listen(8099,'127.0.0.1',r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:8099/Yoka-store/consult',{waitUntil:'networkidle0'});
await p.type('.rk-cons-input','جفاف'); await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,500));
console.log(await p.evaluate(()=>{
  const r=s=>{const e=document.querySelector(s); const b=e.getBoundingClientRect(); return s+' x='+Math.round(b.x)+' w='+Math.round(b.width)+' ta='+getComputedStyle(e).textAlign+' dir='+getComputedStyle(e).direction;};
  return [r('.rk-cons-card'),r('.rk-cons-pic'),r('.rk-cons-body'),r('.rk-cons-name'),r('.rk-cons-why'),r('.rk-cons-add')].join('\n');
}));
await b.close(); srv.close();
