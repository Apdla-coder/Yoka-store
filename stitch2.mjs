import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('https://apdla-coder.github.io/Yoka-store/',{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(900);
await p.evaluate(()=>{const h=document.querySelector('header,.rk-head');if(h){h.style.position='absolute';h.style.top='0';}
  const H=document.body.scrollHeight;for(let y=0;y<H;y+=400)window.scrollTo(0,y);window.scrollTo(0,0);});
await sleep(1200);
const H=await p.evaluate(()=>document.body.scrollHeight); const n=Math.ceil(H/844);
for(let i=0;i<n;i++){await p.evaluate(y=>window.scrollTo(0,y), i*844); await sleep(500); await p.screenshot({path:`/tmp/sq${i}.png`});}
console.log('tiles',n);
await b.close();
