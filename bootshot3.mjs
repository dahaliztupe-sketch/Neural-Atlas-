import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setBypassServiceWorker(true);
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2,isMobile:vp.m,hasTouch:vp.m});
  await p.setRequestInterception(true);
  p.on('request', r => { if (r.url().includes('/assets/') && /\.js(\?|$)/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
  await p.goto('http://localhost:4173/', {waitUntil:'domcontentloaded', timeout:60000});
  await new Promise(r=>setTimeout(r,2000));
  await p.screenshot({path:`/downloads/na-newboot-${vp.tag}.png`});
  console.log(vp.tag,'shot');
  await ctx.close();
}
await b.close();
