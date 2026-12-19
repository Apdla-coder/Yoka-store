import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.goto('https://apdla-coder.github.io/Yoka-store/?cb='+Math.random(),{waitUntil:'networkidle2'});
await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1500));
const rows=await p.evaluate(()=>{
  return [...document.querySelectorAll('section, footer')].map((el,i)=>{
    const cs=getComputedStyle(el); const r=el.getBoundingClientRect();
    const h=el.querySelector('h1,h2,h3'); const hs=h?getComputedStyle(h):null;
    return {i, cls:el.className.slice(0,40), top:Math.round(r.top+window.scrollY), h:Math.round(r.height),
      bg:cs.backgroundColor, bgi:cs.backgroundImage.slice(0,70),
      head:h?h.textContent.trim().slice(0,26):'', headColor:hs?hs.color:''};
  });
});
for (const r of rows) console.log(JSON.stringify(r));
await b.close();
