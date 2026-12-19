import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1440,height:900});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
const dump=async(tag)=>{
  const o=await p.evaluate(()=>{
    const head=document.querySelector('.rk-ess-head');
    const sec=head?head.parentElement:null;
    const info=(e)=>e?{cls:e.className,op:getComputedStyle(e).opacity,tr:getComputedStyle(e).transform,rev:e.getAttribute('data-reveal'),in:e.className.includes('is-in'),rect:(b=>({y:Math.round(b.y),h:Math.round(b.height),w:Math.round(b.width)}))(e.getBoundingClientRect())}:null;
    const kids=sec?[...sec.children].map(info):[];
    return {head:info(head),sec:info(sec),kids,n:sec?sec.children.length:0,secHTML:sec?sec.outerHTML.slice(0,700):null};
  });
  console.log('---',tag,JSON.stringify(o,null,1));
};
await dump('top');
await p.evaluate(()=>window.scrollTo(0,700)); await new Promise(r=>setTimeout(r,1500));
await dump('scrolled700');
await p.screenshot({path:'/downloads/logo/ESS-d.png'});
await b.close();
