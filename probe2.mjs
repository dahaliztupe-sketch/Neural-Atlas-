import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setBypassServiceWorker(true);
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setRequestInterception(true);
p.on('request', r => { if (r.url().includes('/assets/') && /\.js(\?|$)/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await p.goto('http://localhost:4173/', {waitUntil:'domcontentloaded', timeout:60000});
await new Promise(r=>setTimeout(r,2000));
console.log(JSON.stringify(await p.evaluate(()=>{
  const eb=document.querySelector('.na-boot-eyebrow'); const svg=eb&&eb.querySelector('svg');
  const r=e=>{ if(!e) return null; const b=e.getBoundingClientRect(); const c=getComputedStyle(e); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),display:c.display,color:c.color,ff:c.fontFamily.split(',')[0],fs:c.fontSize}; };
  return {eyebrow:r(eb), svg:r(svg), svgHTML: svg? svg.outerHTML.slice(0,120):null, bio:r(document.querySelector('.na-boot-bio'))};
}),null,1));
await b.close();
