import puppeteer from 'puppeteer-core';
const CONTENT=[
 {key:'offers',value:{on:true,title:'عروض الأسبوع',items:[{id:'serum',note:'الأكثر طلباً'},{id:'lipstick',note:''}]}},
 {key:'seasonal',value:{on:true,title:'هدايا الشتا',body:'الشتا أجمل حاجة فيه إنك تدّي حد حاجة صغيرة تفرحه.',ids:['perfume','lipstick','balm','brush'],snow:true,theme:true,heroLine:'كل حاجة بتوصل مغلّفة، وفيه كارت صغير باسمك.',giftIds:['perfume','balm'],ribbon:true}},
 {key:'order',value:['hero','offers','seasonal','essentials','bestsellers']}];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url(); if(r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type,prefer'},body:''});
 if(u.includes('/rest/v1/site_content'))return r.respond({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(CONTENT)});
 return r.continue();});
await p.setViewport({width:1280,height:800,deviceScaleFactor:1});
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'domcontentloaded'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1600));
await p.screenshot({path:'/downloads/logo/X5-desktop.png'});
await b.close();
