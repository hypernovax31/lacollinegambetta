/** Rendu vectoriel : textes/fontes/SVG conservés, pas d'image pleine page. */
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright';
import engine,{setupLambdaEnvironment} from '@sparticuz/chromium';
import {carteChromiumArgs} from './chromium-args.mjs';
import {installLocalFonts,checkPageFonts} from './local-fonts.mjs';
const root=resolve(import.meta.dirname,'..'),out=resolve(process.argv[2]||'.cache/pdf-download/vector-pages');
mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
 try{res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 process.env.AWS_EXECUTION_ENV||='AWS_Lambda_nodejs22.x';setupLambdaEnvironment(join(tmpdir(),'al2023','lib'));
 browser=await chromium.launch({executablePath:await engine.executablePath(),args:carteChromiumArgs(),headless:true});
 const context=await browser.newContext({viewport:{width:1180,height:1600}});
 await installLocalFonts(context,root);
 const page=await context.newPage();
 await page.goto(`http://127.0.0.1:${server.address().port}/carte.html`,{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);await checkPageFonts(page);
 await page.emulateMedia({media:'screen'});
 // Papier plus grand que la feuille A4 pour conserver les media queries du
 // viewport de composition. Recadrage vectoriel A4 à l'assemblage Python.
 await page.addStyleTag({content:`
 @page {size:1180px 1600px;margin:0}
 html.carte-doc {--carte-scale:1!important}
 html.carte-doc,html.carte-doc body {width:1180px!important;margin:0!important;padding:0!important}
 html.carte-doc #print-document {width:1180px!important;margin:0!important;padding:0!important;display:block!important}
 html.carte-doc .print-page-frame {margin:0!important;width:210mm!important;height:297mm!important;box-shadow:none!important}
 `});
 // Relief imprimé sans alpha ni flou : dégradé opaque très clair vers blanc.
 // Aucun masque de transparence susceptible de devenir un rectangle gris.
 await page.evaluate(()=>{
  document.querySelectorAll('.print-page:not(.print-page--cover) :is(.panel:not(.panel--accent),.food-card,.fmb-card,.fmb-choice)').forEach((card,i)=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.classList.add('pdf-card-relief');svg.setAttribute('viewBox','0 0 100 5');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
   svg.innerHTML=`<defs><linearGradient id="cardRelief${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#eeeaf0"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><path d="M0 0H100Q100 5 96 5H4Q0 5 0 0Z" style="fill:url(#cardRelief${i});stroke:none"/>`;
   card.appendChild(svg);
  });
 });
 const frames=page.locator('.print-page-frame'),count=await frames.count();
 if(count!==9)throw new Error('Neuf pages attendues');
 for(let i=0;i<count;i++){
  await frames.evaluateAll((els,i)=>els.forEach((e,j)=>e.style.display=i===j?'block':'none'),i);
  await page.evaluate(()=>window.scrollTo(0,0));
  const problem=await frames.nth(i).evaluate(el=>{
   const sheet=el.querySelector('.print-page').getBoundingClientRect();
   if(Math.abs(sheet.left)>1||Math.abs(sheet.top)>1)return 'Feuille non ancrée en haut à gauche';
   const zone=el.querySelector('.print-page__content'),flow=zone?.querySelector('.carte-flow');
   if(!flow)return '';
   const z=zone.getBoundingClientRect(),f=flow.getBoundingClientRect();
   if(f.bottom>z.bottom+2||f.right>z.right+2)return 'Contenu hors cadre';
   return '';
  });
  if(i===0){
   const link=await frames.nth(i).locator('a.cover-action').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return {rect:[r.left*.75,r.top*.75,r.right*.75,r.bottom*.75],uri:el.href};
   });
   writeFileSync(join(out,'cover-link.json'),JSON.stringify(link));
  }
  if(i!==0){
   const defects=await frames.nth(i).evaluate(el=>{
    const result=[];
    const sheet=el.querySelector('.print-page');
    if(getComputedStyle(sheet).backgroundColor!=='rgb(255, 255, 255)')result.push('papier non blanc');
    for(const n of sheet.querySelectorAll('*')){
     const s=getComputedStyle(n);
     if(s.boxShadow!=='none'||/blur|drop-shadow/.test(s.filter))result.push(n.className+' : effet flou');
    }
    return result;
   });
   if(defects.length)throw new Error(defects.join(';'));
  }
  if(i===2){
   const band=await frames.nth(i).locator('.accent-band').evaluate(e=>{
    const s=getComputedStyle(e),title=e.querySelector('strong');
    return {background:s.backgroundColor,border:s.borderColor,width:parseFloat(s.borderWidth),text:getComputedStyle(title).color};
   });
   if(band.background!=='rgb(246, 239, 223)'||band.text!=='rgb(50, 19, 64)'||band.width<6)throw new Error('Bandeau : fond, contraste ou contour incorrect');
   // Contraste WCAG des couleurs réellement calculées (objectif >= 7:1).
   const luminance=rgb=>rgb.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
   const ratio=(luminance([246,239,223])+.05)/(luminance([50,19,64])+.05);
   if(ratio<7)throw new Error('Contraste du bandeau insuffisant');
   console.log('✓ Bandeau beige/violet : contraste '+ratio.toFixed(1)+':1, contour épais');
  }
  if(problem)throw new Error(`Page ${i+1} : ${problem}`);
  await page.pdf({path:join(out,`page-${i+1}.pdf`),width:'1180px',height:'1600px',printBackground:true,margin:{top:0,right:0,bottom:0,left:0},preferCSSPageSize:false});
 }
 console.log('✓ Neuf feuilles vectorielles rendues, fontes locales chargées, cadrage contrôlé');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
