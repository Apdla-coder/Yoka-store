import puppeteer from 'puppeteer-core';
const URL='https://apdla-coder.github.io/Yoka-store/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto(URL,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready); await sleep(1000);
await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,50));}window.scrollTo(0,0);});
await sleep(1000);
const H=await p.evaluate(()=>document.body.scrollHeight);
const n=Math.ceil(H/844);
for(let i=0;i<n;i++){
  await p.evaluate(y=>window.scrollTo(0,y), i*844);
  await sleep(650);
  await p.screenshot({path:`/tmp/st${i}.png`});
}
console.log('tiles',n,'H',H);
await b.close();
