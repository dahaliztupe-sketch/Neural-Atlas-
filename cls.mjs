import puppeteer from 'puppeteer-core';
const label = process.argv[2];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const res = {};
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1,isMobile:vp.m,hasTouch:vp.m});
  const c = await p.target().createCDPSession();
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
  await c.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.evaluateOnNewDocument(() => {
    window.__lcp=[]; window.__cls=0; window.__shifts=[]; window.__fcp=null;
    new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp.push({t:Math.round(e.startTime),size:e.size,tag:e.element?e.element.tagName:'removed',cls:String(e.element&&e.element.className||'').slice(0,26)});}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='first-contentful-paint') window.__fcp=Math.round(e.startTime);}).observe({type:'paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()){ if(!e.hadRecentInput){ window.__cls+=e.value; window.__shifts.push({t:Math.round(e.startTime),v:+e.value.toFixed(4)}); } }}).observe({type:'layout-shift',buffered:true});
  });
  await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,6000));
  res[vp.tag] = await p.evaluate(()=>({fcp:window.__fcp, lcpFinal:window.__lcp.slice(-1)[0]||null, lcpAll:window.__lcp.slice(0,4), cls:+window.__cls.toFixed(4), shifts:window.__shifts.slice(0,5)}));
  await p.close();
}
console.log(label, JSON.stringify(res));
await b.close();
