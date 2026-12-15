import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2,isMobile:vp.m,hasTouch:vp.m});
  const errs=[]; p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,140)); }); p.on('pageerror',e=>errs.push('pageerror: '+String(e).slice(0,140)));
  const c = await p.target().createCDPSession();
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
  await c.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.setRequestInterception(true);
  p.on('request', r => { if (/\/assets\/index-[^/]+\.js$/.test(r.url())) setTimeout(()=>r.continue().catch(()=>{}), 2500); else r.continue().catch(()=>{}); });
  await p.goto('http://localhost:4173/', {waitUntil:'domcontentloaded', timeout:60000});
  await new Promise(r=>setTimeout(r,600));
  await p.screenshot({path:`/downloads/na-boot-${vp.tag}.png`});
  await new Promise(r=>setTimeout(r,6000));
  await p.screenshot({path:`/downloads/na-hydrated-${vp.tag}.png`});
  console.log(vp.tag, 'consoleErrors:', JSON.stringify(errs.slice(0,5)));
  await p.close();
}
await b.close();
