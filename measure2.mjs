import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const results = {};
for (const vp of [{w:412,h:915,m:true,tag:'mobile'},{w:1280,h:900,m:false,tag:'desktop'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2,isMobile:vp.m,hasTouch:vp.m});
  const c = await p.target().createCDPSession();
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
  await c.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.evaluateOnNewDocument(() => {
    window.__lcp=[]; window.__paints=[]; window.__cls=0; window.__shifts=[];
    new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp.push({t:Math.round(e.startTime),size:e.size,tag:e.element&&e.element.tagName,cls:e.element&&e.element.className,txt:(e.element&&e.element.innerText||'').slice(0,40)});}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__paints.push([e.name,Math.round(e.startTime)]);}).observe({type:'paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()){ if(!e.hadRecentInput){ window.__cls+=e.value; window.__shifts.push({t:Math.round(e.startTime),v:+e.value.toFixed(4)}); } }}).observe({type:'layout-shift',buffered:true});
  });
  await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,220));
  const boot = await p.evaluate(()=>{ const el=document.querySelector('.na-boot-bio'); if(!el) return null; const r=el.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}; });
  await p.screenshot({path:`/downloads/na-boot-${vp.tag}.png`});
  await new Promise(r=>setTimeout(r,6000));
  const after = await p.evaluate(()=>{
    const el=[...document.querySelectorAll('p')].find(p=>p.className.includes('max-w-xl'));
    const r=el?el.getBoundingClientRect():null;
    return {p:r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null,
      lcp:window.__lcp.slice(-1)[0]||null, fcp:(window.__paints.find(x=>x[0]==='first-contentful-paint')||[])[1]||null,
      cls:+window.__cls.toFixed(4), shifts:window.__shifts.slice(0,6)};
  });
  await p.screenshot({path:`/downloads/na-hydrated-${vp.tag}.png`});
  results[vp.tag]={boot, after};
  await p.close();
}
console.log(JSON.stringify(results,null,1));
await b.close();
