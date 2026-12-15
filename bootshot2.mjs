import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2,isMobile:vp.m,hasTouch:vp.m});
  await p.setRequestInterception(true);
  p.on('request', r => { if (/\.js(\?|$)/.test(r.url()) && r.url().includes('/assets/')) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
  await p.goto('http://localhost:4173/', {waitUntil:'domcontentloaded', timeout:60000});
  await new Promise(r=>setTimeout(r,2500));
  const state = await p.evaluate(()=>({boot: !!document.querySelector('.na-boot-bio'), y: (()=>{const e=document.querySelector('.na-boot-bio'); const r=e&&e.getBoundingClientRect(); return r?Math.round(r.y):null;})()}));
  await p.screenshot({path:`/downloads/na-bootonly-${vp.tag}.png`});
  console.log(vp.tag, JSON.stringify(state));
  await p.close();
}
await b.close();
