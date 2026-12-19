import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const paths=['/Yoka-store/','/Yoka-store/shop','/Yoka-store/product/cream','/Yoka-store/product/perfume','/Yoka-store/cart','/Yoka-store/nonsense'];
for(const p of paths){
  const page=await b.newPage(); await page.setViewport({width:390,height:844});
  const resp=await page.goto('http://localhost:8099'+p,{waitUntil:'networkidle0'});
  await page.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,500));
  const o=await page.evaluate(()=>{
    const h1=document.querySelector('.rk-h2-title, .rk-shop-h, .rk-pg-name, h2, h1');
    const links=[...document.querySelectorAll('a')].slice(0,4).map(a=>a.getAttribute('href'));
    return {title:(h1?h1.textContent:'').trim().slice(0,40), links, brokenImgs:[...document.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length,
      path:location.pathname};
  });
  console.log(resp.status(), p, JSON.stringify(o));
  await page.close();
}
await b.close();
