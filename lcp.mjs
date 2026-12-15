import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:412,height:915,deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
await p.setCacheEnabled(false);
const c = await p.target().createCDPSession();
await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
await c.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.evaluateOnNewDocument(() => {
  window.__lcp=[]; window.__paints=[];
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({t:Math.round(e.startTime), size:e.size, tag:e.element?e.element.tagName:null, cls:e.element?e.element.className:null, txt:(e.element&&e.element.innerText||'').slice(0,60), url:e.url||null}); }).observe({type:'largest-contentful-paint', buffered:true});
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__paints.push([e.name, Math.round(e.startTime)]); }).observe({type:'paint', buffered:true});
});
await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
await new Promise(r=>setTimeout(r,6000));
const out = await p.evaluate(() => {
  const lcp = window.__lcp; const last = lcp[lcp.length-1]||null;
  const nav = performance.getEntriesByType('navigation')[0];
  const res = performance.getEntriesByType('resource').filter(r=>['script','css','fetch','link','other'].includes(r.initiatorType)).map(r=>({n:r.name.split('/').pop(), s:Math.round(r.startTime), d:Math.round(r.duration)})).sort((a,b)=>b.d-a.d).slice(0,8);
  const fcp = (window.__paints||[]).find(x=>x[0]==='first-contentful-paint');
  return {lcpChain: lcp.slice(-3), fcp, domContentLoaded: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), slowest: res};
});
console.log(JSON.stringify(out,null,1));
await b.close();
