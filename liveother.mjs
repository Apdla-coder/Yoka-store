import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [path,name] of [['/','Z2-home'],['/shop/','Z2-shop'],['/wishlist/','Z2-wish'],['/cart/','Z2-cart']]){
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:390,height:844,deviceScaleFactor:2});
  await p.goto(B+path+'?cb='+Math.random(),{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,900));
  await p.screenshot({path:`/downloads/logo/${name}.png`,fullPage:true});
  await p.close();
}
await b.close();
