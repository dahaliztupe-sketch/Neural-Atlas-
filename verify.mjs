import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx = await b.createBrowserContext();
const p = await ctx.newPage();
await p.setBypassServiceWorker(true);
await p.setViewport({width:1280,height:900});
await p.evaluateOnNewDocument(()=>{ localStorage.setItem('neural_atlas_lang','ar'); localStorage.setItem('neural_atlas_theme','light'); });
await p.goto('http://localhost:4173/academic', {waitUntil:'load', timeout:60000});
await new Promise(r=>setTimeout(r,4000));
const out = await p.evaluate(()=>{
  const f = (loc, d) => new Intl.DateTimeFormat(loc, {year:'numeric',month:'short',day:'numeric'}).format(new Date(d));
  const d = '2026-10-01T00:00:00Z';
  // visible dates rendered by the app
  const seen=[]; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while(w.nextNode()){ const t=(w.currentNode.textContent||'').trim(); if(/\d{1,2}\s+\S+\s+\d{4}|[\u0660-\u0669]{3,}/.test(t) && t.length<40) seen.push(t); if(seen.length>6) break; }
  return {arEG: f('ar-EG', d), arLatn: f('ar-EG-u-nu-latn', d), visible: seen};
});
console.log(JSON.stringify(out));
await b.close();
