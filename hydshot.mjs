import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setBypassServiceWorker(true);
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2,isMobile:vp.m,hasTouch:vp.m});
  await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,6000));
  await p.screenshot({path:`/downloads/na-live-${vp.tag}.png`});
  console.log(vp.tag,'ok');
  await ctx.close();
}
await b.close();
