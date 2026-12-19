import puppeteer from 'puppeteer-core';
const B='https://apdla-coder.github.io/Yoka-store';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
// put something in the cart first
await p.goto(B+'/product/cream',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900));
const add=await p.$$('button'); 
await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>/ضيف للسلة/.test(b.textContent)); if(bs[0]) bs[0].click();});
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>{window.history.pushState({},'','/Yoka-store/checkout'); window.dispatchEvent(new Event('yoka:navigate'));}); await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/P1-co-form.png'});
// fill
await p.evaluate(()=>{
  const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(el.constructor.prototype,'value').set; d.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));};
  const inputs=[...document.querySelectorAll('.rk-cofield input')];
  set(inputs[0],'عبدالله هاني'); set(inputs[1],'01228877566');
  const sel=document.querySelector('.rk-cofield select'); const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set; d.call(sel,'القاهرة'); sel.dispatchEvent(new Event('change',{bubbles:true}));
  const ta=document.querySelector('.rk-cofield textarea'); set(ta,'شارع الجيش، عمارة 12، الدور التالت، جنب الصيدلية');
});
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/logo/P1-co-filled.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/كمّل للمراجعة/.test(b.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/P1-co-review.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/تأكيد الطلب/.test(b.textContent)); if(b) b.click();});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/logo/P1-co-done.png'});
console.log('ok');
await b.close();
