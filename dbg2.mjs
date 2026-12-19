import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8099/Yoka-store';
const CORS={'access-control-allow-origin':'*'};
const PROD=[{id:'cream',name:'كريم',category:'skincare',price:275,description:'x',image:'',stock:24,sort:1,active:true}];
const OLD={on:true,title:'موضة الشتاء',body:'قديم',ids:['cream'],snow:false,heroLine:'',giftIds:[],ribbon:false,theme:false};
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setRequestInterception(true);
p.on('console',m=>{if(m.text().startsWith('DBG'))console.log(m.text());});
p.on('request',r=>{const u=r.url(),m=r.method();
  if(u.includes('supabase'))console.log('REQ',m,u.replace('https://pzzurpnmcreiulrokqih.supabase.co','').slice(0,90), (r.postData()||'').slice(0,60));
  try{
  if(m==='OPTIONS')return r.respond({status:204,headers:{...CORS,'access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type,prefer'},body:''});
  if(u.includes('/auth/v1/token'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify({access_token:'fresh',refresh_token:'fresh2'})});
  if(u.includes('/rest/v1/products'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify(PROD)});
  if(u.includes('/rest/v1/site_content')){
    if(m==='PATCH')return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify([{key:'seasonal',value:OLD}])});
    return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify([{key:'seasonal',value:OLD}])});
  }
  return r.continue();}catch(e){console.log('ERR',String(e).slice(0,100));try{return r.continue()}catch{}}
});
await p.evaluateOnNewDocument(()=>{sessionStorage.setItem('yoka:admin',JSON.stringify({token:'demo',refresh:'demo',email:'a@b.c',at:Date.now()}));});
await p.setViewport({width:390,height:844});
await p.goto(B+'/admin/?cb='+Math.random(),{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,800));
console.log('tabs', await p.evaluate(()=>document.querySelectorAll('.rk-adm-tabs button').length));
await p.evaluate(()=>{const t=[...document.querySelectorAll('.rk-adm-tabs button')].find(x=>x.textContent.includes('المحتوى'));t?.click();});
await new Promise(r=>setTimeout(r,800));
const labels=await p.evaluate(()=>[...document.querySelectorAll('button')].map(b2=>b2.textContent.trim()).filter(t=>t==='حفظ القسم').length);
console.log('save buttons', labels);
await p.evaluate(()=>{const btns=[...document.querySelectorAll('button')].filter(b2=>b2.textContent.trim()==='حفظ القسم');btns[0]?.click();});
await new Promise(r=>setTimeout(r,1500));
console.log('toast', await p.evaluate(()=>document.querySelector('.rk-adm-toast')?.textContent||null));
await b.close();
