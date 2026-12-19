import puppeteer from 'puppeteer-core';
const SB='https://pzzurpnmcreiulrokqih.supabase.co', KEY='sb_publishable_MeGwp37lV-gqvDCgRbz8pA_99RYl2x0';
const CONTENT=await (await fetch(`${SB}/rest/v1/site_content?select=key,value`,{headers:{apikey:KEY}})).json();
const PRODS=await (await fetch(`${SB}/rest/v1/products?select=*&order=sort.asc`,{headers:{apikey:KEY}})).json();
const CORS={'access-control-allow-origin':'*'};
const B='https://apdla-coder.github.io/Yoka-store';
async function open(){
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
  const p=await b.newPage(); const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200));});
  p.on('pageerror',e=>errs.push('PAGEERROR '+String(e).slice(0,200)));
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url();
    if(r.method()==='OPTIONS')return r.respond({status:204,headers:{...CORS,'access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type,prefer'},body:''});
    if(u.includes('/rest/v1/orders'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:'[]'});
    if(u.includes('/rest/v1/order_items'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:'[]'});
    if(u.includes('/rest/v1/products'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify(PRODS)});
    if(u.includes('/rest/v1/site_content'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify(CONTENT)});
    return r.continue();});
  await p.evaluateOnNewDocument(()=>{sessionStorage.setItem('yoka:admin',JSON.stringify({token:'demo',refresh:'demo',email:'admin@yokastore.com',at:Date.now()}));});
  await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(B+'/admin/?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,800));
  return {b,p,errs};
}
async function tab(name, file, sel){
  const {b,p,errs}=await open();
  await p.evaluate((n)=>{const t=[...document.querySelectorAll('.rk-adm-tabs button')].find(x=>x.textContent.includes(n));t?.click();}, name);
  await new Promise(r=>setTimeout(r,900));
  if(sel){ const y=await p.evaluate((s)=>{const e=document.querySelector(s);return e?e.getBoundingClientRect().top+window.scrollY:null;},sel);
    if(y) { await p.evaluate((yy)=>window.scrollTo(0,yy-70),y); await new Promise(r=>setTimeout(r,400)); } }
  await p.screenshot({path:file});
  console.log(name, 'errors:', errs.length?errs.join(' | '):'none');
  await b.close();
}
await tab('المحتوى','/downloads/logo/A1-content-top.png',null);
await tab('المحتوى','/downloads/logo/A2-content-seasonal.png','.rk-adm-card:nth-of-type(5)');
await tab('المنتجات','/downloads/logo/A3-products.png',null);
await tab('الأوردرات','/downloads/logo/A4-orders.png',null);
