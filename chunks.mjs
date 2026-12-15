import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const path of ['/', '/notes', '/admin']) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setBypassServiceWorker(true);
  await p.setViewport({width:412,height:915,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await p.goto('http://localhost:4173'+path, {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,6000));
  const js = await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).map(r=>r.name.split('/').pop().replace(/-[A-Za-z0-9_-]{8}\.js$/,'')));
  const extra = await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/googleapis|gstatic/.test(r.name)).map(r=>r.name.split('/')[2]));
  console.log(path, '| chunks:', JSON.stringify([...new Set(js)]), '| thirdparty:', JSON.stringify([...new Set(extra)]));
  await ctx.close();
}
await b.close();
