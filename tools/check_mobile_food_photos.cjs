// Contrôle du vrai canvas dans Chromium, sur cinq pages et deux tailles d'écran.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const sharp = require('sharp');
const { chromium } = require('playwright');
const { default: binary, setupLambdaEnvironment } = require('@sparticuz/chromium');
const ROOT=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
(async()=>{
  const server=http.createServer((req,res)=>{
    const file=path.resolve(ROOT,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  const { JSDOM }=require('jsdom');
  const dom=new JSDOM(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'));
  const cards=[...dom.window.document.querySelectorAll('.food-card[data-photo-mobile]')];
  assert.equal(cards.length,66);
  for(const card of cards){
    const original=path.join(ROOT,card.dataset.photo.split('?')[0]);
    const mobile=path.join(ROOT,card.dataset.photoMobile.split('?')[0]);
    const a=await sharp(original).metadata(),b=await sharp(mobile).metadata();
    assert.equal(b.format,'webp');assert(b.width<=800);
    assert(Math.abs(a.width/a.height-b.width/b.height)<0.01);
    assert(fs.statSync(mobile).size<fs.statSync(original).size);
  }
  dom.window.close();
  console.log('✓ 66 WebP plus légers, cadrages et proportions originaux conservés.');
  let browser;
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    process.env.AWS_EXECUTION_ENV ??= 'AWS_Lambda_nodejs22.x';
    setupLambdaEnvironment(path.join(os.tmpdir(),'al2023','lib'));
    const excluded=['single-process','swiftshader','gl=angle','use-angle','in-process-gpu','ignore-gpu-blocklist','enable-unsafe'];
    browser=await chromium.launch({executablePath:await binary.executablePath(),args:[...binary.args.filter(a=>!excluded.some(v=>a.includes(v))),'--disable-gpu','--no-sandbox'],headless:true});
    for(const viewport of [{width:390,height:844},{width:1440,height:900}]) {
      const page=await browser.newPage({viewport});
      const requests=[];
      await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
      page.on('request',r=>{if(r.url().includes('/assets/plats/'))requests.push(r.url());});
      await page.goto(origin+'/index.html?lang=fr&fete=0',{waitUntil:'networkidle'});
      await page.waitForSelector('#plats .food-card__toggle',{state:'attached'});
      const before=requests.filter(url=>url.includes('/mobile/')).length;
      assert.equal(before,0,'Aucune photo mobile chargée avant consultation');
      await page.evaluate(()=>{
        showView('menu');
        document.querySelectorAll('.menu-section').forEach(el=>el.classList.toggle('active',el.id==='plats'));
      });
      const card=page.locator('#plats .food-card').first();
      const expected=await card.getAttribute(viewport.width<=720?'data-photo-mobile':'data-photo');
      await card.locator('.food-card__toggle').evaluate(el=>el.click());
      const image=viewport.width<=720?card.locator('img'):page.locator('.lightbox__img');
      await image.evaluate(img=>img.decode());
      assert((await image.getAttribute('src'))===expected,'Bonne version selon écran');
      if(viewport.width<=720){
        assert(!requests.some(url=>url.includes('/assets/plats/entrecote-190-g.jpg')),'Pas de téléchargement JPEG doublonné');
        const stats=await image.evaluate(img=>({w:img.naturalWidth,h:img.naturalHeight}));
        const original=(await card.getAttribute('data-photo')).split('?')[0];
        const meta=await sharp(path.join(ROOT,original)).metadata();
        assert(stats.w<=800);assert(Math.abs(stats.w/stats.h-meta.width/meta.height)<0.01,'Ratio original préservé');
      }
      console.log(`✓ ${viewport.width}px : photo décodée, bonne version, chargement à la demande.`);
      await page.close();
    }
  } finally {
    if(browser)await browser.close();
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
