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
  await p.screenshot({path:`/downloads/na5-${tag}-${name}.png`});
  const info = await p.evaluate(()=>{
    const meta = document.querySelector('.na-hero-meta') || [...document.querySelectorAll('div')].find(d=>d.className.includes('font-mono') && d.className.includes('text-xs'));
    const r = meta && meta.getBoundingClientRect();
    const c = meta && getComputedStyle(meta);
    const dateEl = [...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /[0-9٠-٩]{4}/.test(e.textContent||'')).slice(0,3).map(e=>e.textContent.trim().slice(0,34));
    return {metaRect: r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null, color: c?c.color:null, dates: dateEl};
  });
  console.log(name, JSON.stringify(info));
  await ctx.close();
}
await shot('en-light', {lang:'en', theme:'light', path:'/'});
await shot('en-dark', {lang:'en', theme:'dark', path:'/'});
await shot('ar-academic', {lang:'ar', theme:'light', path:'/academic'});
await b.close();
