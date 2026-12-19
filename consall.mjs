import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT='/downloads/yoka-standalone/docs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u.startsWith('/Yoka-store'))u=u.slice('/Yoka-store'.length);if(u===''||u==='/')u='/index.html';let f=path.join(ROOT,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f=f+'.html';if(!fs.existsSync(f)){res.writeHead(404);res.end('x');return;}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(f));});
await new Promise(r=>srv.listen(8099,'127.0.0.1',r));
const B='http://127.0.0.1:8099/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const tests=['جفاف','حبوب','تصبغات','هالات سودة','بشرة دهنية','بشرتي حساسة وبتحمر','عندي تجاعيد','عايزة هدية','بقع ودهون'];
for(const t of tests){
  const p=await b.newPage(); await p.setViewport({width:390,height:844});
  await p.goto(B+'/consult',{waitUntil:'networkidle0'});
  await p.type('.rk-cons-input',t); await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,300));
  const out=await p.evaluate(()=>({msgs:[...document.querySelectorAll('.rk-msg')].map(m=>m.textContent).slice(1),cards:[...document.querySelectorAll('.rk-cons-name')].map(e=>e.textContent),whys:[...document.querySelectorAll('.rk-cons-why')].map(e=>e.textContent)}));
  console.log('\n### '+t+'\n'+out.msgs.join(' | ')+'\n  -> '+out.cards.join(', ')+'\n  '+out.whys.join(' // '));
  await p.close();
}
// refinement: second message adds a concern
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.goto(B+'/consult',{waitUntil:'networkidle0'});
await p.type('.rk-cons-input','بشرتي جافة'); await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,250));
await p.type('.rk-cons-input','وكمان عندي تصبغات'); await p.click('.rk-cons-send'); await new Promise(r=>setTimeout(r,300));
console.log('\n### refine\n'+ (await p.evaluate(()=>[...document.querySelectorAll('.rk-msg')].map(m=>m.textContent).slice(1).join(' | ')+'\n  -> '+[...document.querySelectorAll('.rk-cons-name')].map(e=>e.textContent).join(', '))));
await b.close(); srv.close();
