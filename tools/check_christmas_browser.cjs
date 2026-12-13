// Contrôle du vrai canvas dans Chromium, sur cinq pages et deux tailles d'écran.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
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
  let browser;
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    process.env.AWS_EXECUTION_ENV ??= 'AWS_Lambda_nodejs22.x';
    setupLambdaEnvironment(path.join(os.tmpdir(),'al2023','lib'));
    const excluded=['single-process','swiftshader','gl=angle','use-angle','in-process-gpu','ignore-gpu-blocklist','enable-unsafe'];
    browser=await chromium.launch({executablePath:await binary.executablePath(),args:[...binary.args.filter(a=>!excluded.some(v=>a.includes(v))),'--disable-gpu','--no-sandbox'],headless:true});
    for(const viewport of [{width:390,height:844},{width:1440,height:900}]) {
      const page=await browser.newPage({viewport,reducedMotion:'no-preference'});
      page.setDefaultTimeout(10000);
      await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
      for(const file of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']) {
        await page.goto(origin+'/'+file+'?fete=noel',{waitUntil:'domcontentloaded'});
        await page.waitForFunction(()=>window.__xmas?.active && document.querySelector('#xmas-snow.on'));
        await page.waitForFunction(()=>{
          const c=document.querySelector('#xmas-snow');
          return c && c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0);
        });
        const state=await page.evaluate(()=>{
          const c=document.querySelector('#xmas-snow'),r=c.getBoundingClientRect();
          return {width:r.width,height:r.height,pointerEvents:getComputedStyle(c).pointerEvents,count:document.querySelectorAll('#xmas-snow').length};
        });
        assert.deepEqual(state,{width:viewport.width,height:viewport.height,pointerEvents:'none',count:1});
        // Le SVG et son conteneur ne doivent pas peindre de voile autour du dessin.
        const alpha = await page.evaluate(async()=>{
          const img=document.querySelector('#xmas-sleigh img');
          await img.decode();
          const canvas=document.createElement('canvas');canvas.width=1116;canvas.height=363;
          const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,1116,363);
          const corners=[[0,0],[1115,0],[0,362],[1115,362]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]);
          window.__xmas.fly({top:120,duration:10000,dir:'ltr'});
          const root=document.querySelector('#xmas-sleigh');
          return {corners,background:getComputedStyle(root).backgroundColor,imageBackground:getComputedStyle(img).backgroundColor,
            filter:getComputedStyle(img).filter,shadow:getComputedStyle(root).boxShadow,trail:!!root.querySelector('.trail')};
        });
        assert.deepEqual(alpha,{corners:[0,0,0,0],background:'rgba(0, 0, 0, 0)',imageBackground:'rgba(0, 0, 0, 0)',filter:'none',shadow:'none',trail:false});
        await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('#xmas-snow'));
        await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForSelector('#xmas-snow.on');
        await page.emulateMedia({media:'print'});
        assert.equal(await page.locator('#xmas-snow').isVisible(),false);
        await page.emulateMedia({media:'screen'});
        console.log(`✓ Chromium ${viewport.width}×${viewport.height} : ${file}, flocons réellement dessinés, clics non bloqués, mouvement réduit/impression.`);
      }
      await page.close();
    }
  } finally {
    if(browser)await browser.close();
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
