/* Chromium réel : tailles compactes, hauteur réduite, zoom et grand texte.
   NODE_PATH doit permettre playwright et @sparticuz/chromium. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),chromiumPackage=require('@sparticuz/chromium');
const binary=chromiumPackage.default||chromiumPackage;
const root=path.resolve(__dirname,'..');
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://site').pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}
   const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2'};
   res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(data);});
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args,headless:true});
  const page=await browser.newPage();
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  for(const [width,height] of [[390,844],[390,420],[195,422],[640,360],[844,390],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?fete=yennayer',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{window.showView('cover');window.sizeCoverMedallion();});
   await page.waitForTimeout(150);
   const check=async()=>page.evaluate(()=>{
    window.sizeCoverMedallion();
    const c=document.querySelector('#cover-section .medallion-container'),f=c.querySelector('.medallion-frame'),a=c.querySelector('.cover-action');
    const r=f.getBoundingClientRect(),b=a.getBoundingClientRect();
    return {available:c.clientWidth,width:r.width,height:r.height,frameBottom:r.bottom,buttonTop:b.top};
   });
   const m=await check();
   assert(Math.abs(m.width-m.available)<2,JSON.stringify({width,height,m}));
   assert(Math.abs(m.width-m.height)<2,'cercle non déformé');
   assert(m.buttonTop>=m.frameBottom-1,'bouton sous le cercle');
   await page.addStyleTag({content:'html{font-size:150%!important}'});
   await page.evaluate(()=>window.sizeCoverMedallion());
   const large=await check();assert(large.width>=m.width-2,'grand texte ne rétrécit pas le logo');
   console.log('✓ Médaillon largeur disponible et grand texte : '+width+'×'+height);
  }
  // Le pincement zoome visuellement sans modifier la largeur de mise en page.
  await page.setViewportSize({width:390,height:844});
  const cdp=await page.context().newCDPSession(page);
  const before=await page.locator('.medallion-frame').boundingBox();
  await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
  await page.evaluate(()=>window.sizeCoverMedallion());
  const after=await page.locator('.medallion-frame').boundingBox();
  assert(Math.abs(after.width-before.width)<2,'pas de rétrécissement induit par le pinch zoom');
  console.log('✓ Pinch zoom ×2 : taille de mise en page stable');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
