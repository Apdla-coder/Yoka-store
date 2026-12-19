import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto('http://localhost:8098/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,1200));
const out=await p.evaluate(()=>{
  const W=document.documentElement.clientWidth, bad=[];
  document.querySelectorAll('*').forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.width>0 && (r.right>W+1.5 || r.left<-1.5)){
      bad.push({tag:el.tagName.toLowerCase(), cls:(el.className&&el.className.toString().slice(0,40))||'', l:Math.round(r.left), r:Math.round(r.right), t:Math.round(r.top+window.scrollY), txt:(el.textContent||'').trim().slice(0,24)});
    }
  });
  return {W, sw:document.documentElement.scrollWidth, bad:bad.slice(0,14)};
});
console.log(JSON.stringify(out,null,1));
await b.close();
