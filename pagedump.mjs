import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
for (const u of ['/shop','/product/serum','/cart','/wishlist','/checkout']) {
  await p.goto('http://127.0.0.1:8099/Yoka-store'+u,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,800));
  const info=await p.evaluate(()=>{
    const root=document.querySelector('.rk-route');
    const secs=[...document.querySelectorAll('.rk-route > *')].map(e=>e.tagName+'.'+String(e.className).slice(0,50));
    const heads=[...document.querySelectorAll('h1,h2')].slice(0,4).map(e=>e.tagName+'.'+String(e.className).slice(0,40));
    return {root:root?root.className:'none', secs, heads, bg:getComputedStyle(document.body).backgroundColor};
  });
  console.log(u, JSON.stringify(info));
}
await b.close();
