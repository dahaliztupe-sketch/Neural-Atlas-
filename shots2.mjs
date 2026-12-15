import puppeteer from 'puppeteer-core';
const tag = process.argv[2];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
async function shot(name, {lang='en', theme='light', path='/'} = {}) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setBypassServiceWorker(true);
  await p.setViewport({width:1280,height:900,deviceScaleFactor:2});
  await p.evaluateOnNewDocument((l,t)=>{ localStorage.setItem('neural_atlas_lang', l); localStorage.setItem('neural_atlas_theme', t); }, lang, theme);
  await p.goto('http://localhost:4173'+path, {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,4500));
  const meta = await p.evaluate(()=>{
    const el = document.querySelector('.na-hero-meta');
    if(!el) return null;
    const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
    return {rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}, color:c.color, band: getComputedStyle(el, '::before').backgroundColor};
  });
  await p.screenshot({path:`/downloads/na5-${tag}-${name}.png`});
  const dates = await p.evaluate(()=>{
    const out=[]; const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while(w.nextNode()){ const t=(w.currentNode.textContent||'').trim(); if(/[\u0660-\u0669]{1,4}/.test(t) && t.length<40) out.push(t); if(out.length>4) break; }
    return out;
  });
  console.log(name, JSON.stringify({meta, dates}));
  await ctx.close();
}
await shot('en-light', {lang:'en', theme:'light', path:'/'});
await shot('en-dark', {lang:'en', theme:'dark', path:'/'});
await shot('ar-milestones', {lang:'ar', theme:'light', path:'/milestones'});
await b.close();
