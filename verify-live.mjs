import pp from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
const go=async(u)=>{await p.goto(B+u,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1100));};
await go('/');
await p.evaluate(()=>localStorage.removeItem('yoka:wishlist'));
await go('/wishlist');
console.log('wishlist empty title:', await p.title());
console.log('empty state text:', (await p.evaluate(()=>document.body.innerText)).includes('مفيش حاجة محفوظة'));
await p.screenshot({path:'/downloads/logo/L2-wish-empty.png'});
await go('/product/cream');
const heart = await p.evaluate(()=>{const h=document.querySelector('.rk-pdp-heart'); if(!h) return 'none'; h.click(); return h.className;});
await new Promise(r=>setTimeout(r,600));
console.log('heart:', heart);
await p.screenshot({path:'/downloads/logo/L2-pdp-heart.png'});
await go('/wishlist');
console.log('wishlist full title:', await p.title(), 'count text:', await p.evaluate(()=>document.body.innerText.split('\n').slice(0,6).join(' | ')));
await p.screenshot({path:'/downloads/logo/L2-wish-full.png'});
// footer link
await go('/');
const fl = await p.evaluate(()=>{const a=[...document.querySelectorAll('footer a')].find(x=>x.textContent.trim()==='المفضلة'); return a?a.getAttribute('href'):'missing';});
console.log('footer wishlist href:', fl);
if(fl!=='missing'){ await Promise.all([p.waitForNavigation({waitUntil:'networkidle0'}), p.evaluate(()=>{const a=[...document.querySelectorAll('footer a')].find(x=>x.textContent.trim()==='المفضلة'); a.click();})]); await new Promise(r=>setTimeout(r,900)); console.log('after footer click url:', p.url()); }
// desktop PDP
const d=await b.newPage(); await d.setViewport({width:1440,height:900,deviceScaleFactor:1});
await d.goto(B+'/product/cream',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200));
const w=await d.evaluate(()=>{const el=document.querySelector('.rk-pdp-cols,.rk-pdp-grid,.rk-pdp-buy')||document.querySelector('main'); const r=el?el.getBoundingClientRect():null; return r?{w:Math.round(r.width),x:Math.round(r.x)}:null;});
console.log('desktop pdp main box:', JSON.stringify(w));
await d.screenshot({path:'/downloads/logo/L2-pdp-desk.png'});
// home + 404 cold pair
const h2=await b.newPage(); await h2.setViewport({width:390,height:844,deviceScaleFactor:2});
await h2.goto(B+'/',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200)); await h2.screenshot({path:'/downloads/logo/L2-home.png'});
await h2.goto(B+'/nope-404',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200)); console.log('404 title:', await h2.title()); await h2.screenshot({path:'/downloads/logo/L2-404.png'});
await b.close();
