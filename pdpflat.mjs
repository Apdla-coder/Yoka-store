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
for(const [W,tag] of [[390,'m'],[1440,'d']]){
  const p=await b.newPage(); await p.setViewport({width:W,height:W>=900?900:844,deviceScaleFactor:2});
  await p.goto(B+'/product/cream',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
  const o=await p.evaluate(()=>{
    const cs=(s)=>{const e=document.querySelector(s);return e?getComputedStyle(e):null};
    const pd=cs('.rk-pdp'), nm=cs('.rk-pdp-name'), pr=cs('.rk-pdp-price'), row=cs('.rk-pdp-r b'), lab=cs('.rk-pdp-r span'), buy=cs('.rk-pdp-buy'), copy=cs('.rk-pdp-long');
    const cards=[...document.querySelectorAll('.rk-pdp > .rk-pdp-card')].map(c=>{const s=getComputedStyle(c);return {cls:c.className,bg:s.backgroundColor,border:s.borderTopWidth+' '+s.borderTopColor}});
    return {page:pd.backgroundColor,ink:pd.color,name:nm.color,price:pr.color,rowB:row.color,lab:lab.color,buyBg:buy.backgroundColor,buyInk:buy.color,copy:copy.color,cards,
      docW:document.documentElement.scrollWidth,galBg:getComputedStyle(document.querySelector('.rk-gal-frame')).backgroundColor};
  });
  console.log(tag,JSON.stringify(o,null,1));
  await p.screenshot({path:`/downloads/logo/W-pdp-${tag}.png`,fullPage:true});
  await p.close();
}
await b.close(); srv.close();
