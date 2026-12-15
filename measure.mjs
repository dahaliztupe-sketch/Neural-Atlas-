import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
for (const vp of [{w:412,h:915,m:true},{w:1280,h:900,m:false}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1,isMobile:vp.m,hasTouch:vp.m});
  await p.goto('http://localhost:4173/', {waitUntil:'load', timeout:60000});
  await new Promise(r=>setTimeout(r,5000));
  const out = await p.evaluate(() => {
    const q = s => document.querySelector(s);
    const info = el => { if(!el) return null; const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
      return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),fs:c.fontSize,lh:c.lineHeight,fw:c.fontWeight,ff:c.fontFamily.split(',')[0],ls:c.letterSpacing}; };
    const hdr = q('header');
    const heroP = [...document.querySelectorAll('p')].find(p => p.className.includes('max-w-xl'));
    const h1 = q('h1');
    const eyebrow = h1 ? h1.parentElement.querySelector('div') : null;
    return {header: info(hdr), eyebrow: info(eyebrow), h1: info(h1), p: info(heroP),
      h1text: h1 && h1.innerText.slice(0,80), ptext: heroP && heroP.innerText.slice(0,60),
      colPad: heroP && getComputedStyle(heroP.parentElement).paddingTop,
      rootPad: heroP && getComputedStyle(heroP.parentElement.parentElement.parentElement.parentElement.parentElement).paddingTop};
  });
  console.log(vp.w, JSON.stringify(out));
  await p.close();
}
await b.close();
