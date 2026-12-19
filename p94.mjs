import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none'],headless:'new'});
for(const [W,id,tag] of [[1440,'cream','d'],[1440,'perfume','d'],[390,'cream','m'],[390,'perfume','m']]){
  const p=await b.newPage(); await p.setViewport({width:W,height:W>=900?900:844});
  await p.goto('http://localhost:8098/#/product/'+id,{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready); await new Promise(r=>setTimeout(r,600));
  await p.evaluate(async()=>{const H=document.body.scrollHeight;for(let y=0;y<H;y+=300){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,70));}window.scrollTo(0,0);});
  await new Promise(r=>setTimeout(r,800));
  const o=await p.evaluate(()=>{
    const cta=document.querySelector('.rk-pg-cta'), prod=document.querySelector('.rk-product');
    const cs=getComputedStyle(cta), ps=getComputedStyle(prod);
    return {docW:document.documentElement.scrollWidth,prodW:Math.round(prod.getBoundingClientRect().width),prodX:Math.round(prod.getBoundingClientRect().x),
      ctaBg:cs.backgroundColor,ctaColor:cs.color,field:ps.backgroundColor,
      stage:(r=>[Math.round(r.x),Math.round(r.width),Math.round(r.height)])(document.querySelector('.rk-pstage').getBoundingClientRect()),
      pg:(r=>[Math.round(r.x),Math.round(r.width)])(document.querySelector('.rk-pg').getBoundingClientRect()),
      h:document.body.scrollHeight};
  });
  console.log(W,id,JSON.stringify(o));
  await p.screenshot({path:`/downloads/logo/C93-${id}-${tag}.png`,fullPage:true});
  await p.close();
}
await b.close();
