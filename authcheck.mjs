import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const path of ['/', '/notes', '/admin']) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage();
  await p.setBypassServiceWorker(true);
  await p.setViewport({width:412,height:915,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errs=[]; p.on('console',m=>{if(m.type()==='error') errs.push(m.text().slice(0,90));});
  const reqs=[];
  p.on('request', r=>{ const u=r.url(); if(/gapi|apis\.google\.com|identitytoolkit|securetoken|firebase\/auth/.test(u)) reqs.push(u.slice(0,70)); });
  await p.goto('http://localhost:4173'+path, {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,6000));
  const txt = await p.evaluate(()=>document.body.innerText.slice(0,80).replace(/\n/g,' | '));
  console.log(path, '| authReqs:', reqs.length, JSON.stringify(reqs.slice(0,2)), '| errs:', JSON.stringify(errs.slice(0,2)), '| text:', txt);
  await ctx.close();
}
await b.close();
