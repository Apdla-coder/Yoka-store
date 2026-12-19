import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await b.newPage();
await p.setViewport({width:560,height:420,deviceScaleFactor:2});
await p.goto('file:///downloads/yoka-standalone/art.html');
await p.evaluate(()=>{document.getElementById('a').innerHTML='<div style="padding:16px">'+santa(200)+'</div><div style="padding:16px;background:#4A1226">'+santa(200)+'</div>';document.getElementById('b').remove();document.getElementById('c').remove();});
await new Promise(r=>setTimeout(r,200));
await p.screenshot({path:'/downloads/logo/ART2.png',fullPage:true});
await b.close();
