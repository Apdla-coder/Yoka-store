import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2}); await p.setCacheEnabled(false);
const q='?cb='+Date.now();
await p.goto(B+'/product/cream'+q,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>/ضيف للسلة/.test(b.textContent)); bs[0]&&bs[0].click();});
await new Promise(r=>setTimeout(r,700));
await p.goto(B+'/checkout'+q,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/R1-1-form.png'});
await p.evaluate(()=>{
  const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(el.constructor.prototype,'value').set; d.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
  const inputs=[...document.querySelectorAll('.rk-cofield input')];
  set(inputs[0],'سارة محمد'); set(inputs[1],'01000000000');
  const sel=document.querySelector('.rk-cofield select'); const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set; d.call(sel,'القاهرة'); sel.dispatchEvent(new Event('change',{bubbles:true}));
  const ta=document.querySelector('.rk-cofield textarea'); set(ta,'شارع الجيش، عمارة 12، الدور التالت، جنب الصيدلية');
});
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/logo/R1-2-filled.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/كمّل للمراجعة/.test(b.textContent)); b&&b.click();});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/R1-3-review.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/تأكيد الطلب/.test(b.textContent)); b&&b.click();});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/R1-4-done.png'});
for(const s of ['about','returns','shipping','faq','contact']){
  await p.goto(`${B}/${s}${q}`,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700));
  await p.screenshot({path:`/downloads/logo/R1-pg-${s}.png`,fullPage:true});
}
await p.close();
const d=await b.newPage(); await d.setViewport({width:1440,height:1000}); await d.setCacheEnabled(false);
await d.goto(B+'/product/cream'+q,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
await d.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>/ضيف للسلة/.test(b.textContent)); bs[0]&&bs[0].click();});
await new Promise(r=>setTimeout(r,600));
await d.goto(B+'/checkout'+q,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
await d.screenshot({path:'/downloads/logo/R1-desk-co.png'});
await d.goto(B+'/shipping'+q,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,800));
await d.screenshot({path:'/downloads/logo/R1-desk-page.png'});
await d.close(); await b.close(); console.log('ok');
