import puppeteer from 'puppeteer-core';
const CONTENT=[
 {key:'offers',value:{on:true,title:'عروض الأسبوع',items:[{id:'serum',note:'الأكثر طلباً'},{id:'lipstick',note:''}]}},
 {key:'seasonal',value:{on:true,title:'هدايا الشتا',body:'الشتا أجمل حاجة فيه إنك تدّي حد حاجة صغيرة تفرحه.',ids:['perfume','lipstick','balm','brush'],snow:true,theme:true,heroLine:'كل حاجة بتوصل مغلّفة، وفيه كارت صغير باسمك.',giftIds:['perfume','balm'],ribbon:true}},
 {key:'order',value:['hero','offers','seasonal','essentials','bestsellers']}];
const runs=[];
for(let i=0;i<3;i++){
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
 const p=await b.newPage(); await p.setRequestInterception(true);
 p.on('request',r=>{const u=r.url(); if(r.method()==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,apikey,content-type,prefer'},body:''});
  if(u.includes('/rest/v1/site_content'))return r.respond({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(CONTENT)});
  return r.continue();});
 await p.setViewport({width:390,height:844,deviceScaleFactor:2});
 await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
 runs.push(await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];
  return {dcl:Math.round(n.domContentLoadedEventEnd),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),flakes:document.querySelectorAll('.rk-snow i').length,scene:document.querySelectorAll('.rk-xmas-hero svg').length};}));
 await b.close();
}
console.log(JSON.stringify(runs));
