import puppeteer from 'puppeteer-core';
const B = 'http://127.0.0.1:8099/Yoka-store';
const CORS={'access-control-allow-origin':'*'};
const PROD=[{id:'cream',name:'كريم مرطب ليلي',category:'skincare',price:275,description:'x',image:'',stock:24,sort:1,active:true}];
const OLD={on:true,title:'موضة الشتاء',body:'قديم',ids:['cream'],snow:false,heroLine:'',giftIds:[],ribbon:false,theme:false};
async function run(name, mode) {
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
  const p=await b.newPage(); await p.setRequestInterception(true);
  let posted=null, refreshed=0, firstOrders=true;
  p.on('request',(r)=>{const u=r.url(),m=r.method();
    try{
    if(m==='OPTIONS')return r.respond({status:204,headers:{...CORS,'access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type,prefer'},body:''});
    if(u.includes('/auth/v1/token')){refreshed++;return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify({access_token:'fresh',refresh_token:'fresh2'})});}
    if(u.includes('/rest/v1/orders')){ if(mode==='stale'&&firstOrders){firstOrders=false;return r.respond({status:401,contentType:'application/json',headers:CORS,body:JSON.stringify({code:'PGRST301',message:'JWT expired'})});} return r.respond({status:200,contentType:'application/json',headers:CORS,body:'[]'});}
    if(u.includes('/rest/v1/order_items'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:'[]'});
    if(u.includes('/rest/v1/products'))return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify(PROD)});
    if(u.includes('/rest/v1/site_content')){
      if(m==='PATCH'){
        if(mode==='rls')return r.respond({status:401,contentType:'application/json',headers:CORS,body:JSON.stringify({code:'42501',message:'new row violates row-level security policy for table "site_content"'})});
        if(mode==='silent')return r.respond({status:200,contentType:'application/json',headers:CORS,body:'[]'});
        posted=JSON.parse(r.postData()||'{}');
        return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify([{key:'seasonal',value:posted.value}])});
      }
      if(m==='POST'){ if(!posted)posted=JSON.parse(r.postData()||'{}'); return r.respond({status:201,headers:CORS,body:''}); }
      const val=(mode==='silent')?OLD:(posted?posted.value:OLD);
      return r.respond({status:200,contentType:'application/json',headers:CORS,body:JSON.stringify([{key:'seasonal',value:val}])});
    }
    return r.continue();
    }catch(e){try{return r.continue();}catch{}}
  });
  await p.evaluateOnNewDocument(()=>{sessionStorage.setItem('yoka:admin',JSON.stringify({token:'demo',refresh:'demo',email:'admin@yokastore.com',at:Date.now()}));});
  await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(B+'/admin/?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
  const ok0=await p.evaluate(()=>document.querySelectorAll('.rk-adm-tabs button').length>0);
  if(!ok0){console.log(name,'LOGGED OUT at load'); await p.screenshot({path:'/downloads/logo/T-'+name+'.png'}); await b.close(); return;}
  await p.evaluate(()=>{const t=[...document.querySelectorAll('.rk-adm-tabs button')].find(b2=>b2.textContent.includes('المحتوى'));t?.click();});
  await new Promise(r=>setTimeout(r,800));
  // toggle the first checkbox inside the seasonal card, then save that card
  const clicked=await p.evaluate(()=>{
    const h=[...document.querySelectorAll('.rk-adm-card h2')].find(e=>e.textContent.includes('قسم موسمي'));
    const card=h?h.closest('.rk-adm-card'):null;
    if(!card)return 'nocard';
    const cb=card.querySelector('input[type=checkbox]');
    cb?.click();
    const btn=[...card.querySelectorAll('button')].find(b2=>b2.textContent.trim()==='حفظ القسم');
    btn?.click();
    return cb?'ok':'nocheck';
  });
  await new Promise(r=>setTimeout(r,1200));
  const st=await p.evaluate(()=>({toast:document.querySelector('.rk-adm-toast')?.textContent?.replace('×','').trim()||null,
    err:!!document.querySelector('.rk-adm-toast.is-err'), login:!!document.querySelector('input[type=password]'), tabs:document.querySelectorAll('.rk-adm-tabs button').length}));
  console.log(name, JSON.stringify(st), 'clicked='+clicked, 'refreshed='+refreshed);
  await p.screenshot({path:'/downloads/logo/T-'+name+'.png'});
  await b.close();
}
for (const m of ['ok','silent','rls','stale']) await run(m,m);
