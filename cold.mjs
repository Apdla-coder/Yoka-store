import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--incognito'],headless:'new'});
const checks=[
 ['/Yoka-store/','home'],['/Yoka-store/shop','shop'],
 ['/Yoka-store/product/cream','cream'],['/Yoka-store/product/perfume','perfume'],['/Yoka-store/cart','cart']];
for(const [p,name] of checks){
  const page=await b.newPage(); await page.setViewport({width:390,height:844});
  const resp=await page.goto(B+p+'?cb='+Math.random(),{waitUntil:'networkidle0'});
  await page.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,700));
  const o=await page.evaluate(()=>({
    url:location.pathname,
    shopTitle:(document.querySelector('.rk-shop-h')?.textContent||'').trim(),
    pdpName:(document.querySelector('.rk-pg-name')?.textContent||'').trim(),
    heroTitle:(document.querySelector('.rk-h2-title')?.textContent||'').trim().slice(0,24),
    brokenImgs:[...document.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length,
    docW:document.documentElement.scrollWidth, vw:innerWidth}));
  console.log(resp.status(), name, JSON.stringify(o));
  if(name==='shop'||name==='perfume'){ await page.screenshot({path:`/downloads/logo/R93-${name}-m.png`,fullPage:true}); }
  await page.close();
}
await b.close();
