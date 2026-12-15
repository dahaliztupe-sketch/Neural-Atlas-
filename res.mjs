import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setBypassServiceWorker(true);
await p.setViewport({width:412,height:915,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const c = await p.target().createCDPSession();
await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
await c.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.evaluateOnNewDocument(()=>{ window.__lcp=[]; new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp.push({t:Math.round(e.startTime),size:e.size});}).observe({type:'largest-contentful-paint',buffered:true}); });
await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
await new Promise(r=>setTimeout(r,8000));
const out = await p.evaluate(()=>{
  const lcp = (window.__lcp.slice(-1)[0]||{}).t || 0;
  const rs = performance.getEntriesByType('resource').filter(r=>/\.(js|css)/.test(r.name)).map(r=>({f:r.name.split('/').pop().slice(0,34), s:Math.round(r.startTime), d:Math.round(r.duration), kb:Math.round((r.transferSize||0)/1024)}));
  return {lcp, scripts: rs.sort((a,b)=>a.s-b.s)};
});
console.log(JSON.stringify(out,null,0));
await b.close();
