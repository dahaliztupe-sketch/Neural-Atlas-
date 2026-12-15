import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:412,height:915,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const c = await p.target().createCDPSession();
await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
await c.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.goto('http://localhost:4173/', {waitUntil:'domcontentloaded', timeout:60000});
const log=[];
for (let i=0;i<14;i++){
  const s = await p.evaluate(()=>({t:Math.round(performance.now()), boot: !!document.querySelector('.na-boot-bio'), rootKids: document.getElementById('root')?document.getElementById('root').children.length:-1, h: document.body.innerText.length}));
  log.push(s);
  await new Promise(r=>setTimeout(r,150));
}
console.log(JSON.stringify(log));
await b.close();
