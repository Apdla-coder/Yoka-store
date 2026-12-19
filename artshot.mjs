import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:560,height:700,deviceScaleFactor:2});
await p.goto('file:///downloads/yoka-standalone/art.html');
await new Promise(r=>setTimeout(r,300));
await p.screenshot({path:'/downloads/logo/ART1.png',fullPage:true});
await b.close();
