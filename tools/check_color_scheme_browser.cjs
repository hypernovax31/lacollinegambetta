/* Serveur local 8080 ; Chromium via @sparticuz/chromium et playwright-core. */
const assert = require('node:assert/strict');
process.env.AWS_EXECUTION_ENV ||= 'AWS_Lambda_nodejs20.x';
const engine = require('@sparticuz/chromium');
const {chromium} = require('playwright-core');
(async () => {
  const browser = await chromium.launch({executablePath: await engine.executablePath(), args:engine.args, headless:true});
  try {
    const page = await browser.newPage({locale:'fr-FR'});
    await page.route('**/*', r => r.request().url().startsWith('http://localhost:8080/') ? r.continue() : r.abort());
    for (const [width,height] of [[390,844],[844,390],[1440,900]]) {
      await page.setViewportSize({width,height});
      for (const file of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']) {
        await page.goto('http://localhost:8080/'+file+'?lang=fr&fete=aucune', {waitUntil:'domcontentloaded'});
        if(file==='index.html') await page.evaluate(()=>{showView('menu');showMenuSection('boissons',[...document.querySelectorAll('.nav-btn')].find(b=>(b.getAttribute('onclick')||'').includes("'boissons'")));});
        const read = () => page.evaluate(() => {
          const selectors=['html','body','.cover-page','.panel','.price-line','.hh-line','input','select','textarea','button','img'];
          return selectors.flatMap(selector=>[...document.querySelectorAll(selector)].slice(0,12).map(el=>{
            const s=getComputedStyle(el);
            return {selector,color:s.color,background:s.backgroundColor,backgroundImage:s.backgroundImage,filter:s.filter,scheme:s.colorScheme};
          }));
        });
        await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
        const light=await read();
        await page.emulateMedia({colorScheme:'dark'});
        const dark=await read();
        assert.deepEqual(dark,light,file+' : palette modifiée par le mode sombre');
        assert.ok(dark[0].scheme.includes('light') && !dark[0].scheme.includes('dark'));
        assert.equal(await page.locator('meta[name="color-scheme"]').getAttribute('content'),'light');
        console.log('✓ '+file+' '+width+'×'+height+' : palette identique clair/sombre');
      }
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
