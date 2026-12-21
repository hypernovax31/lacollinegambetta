import assert from 'node:assert/strict';
import engine, {setupLambdaEnvironment} from '@sparticuz/chromium';
import {chromium} from 'playwright';
process.env.AWS_EXECUTION_ENV ||= 'AWS_Lambda_nodejs22.x';
setupLambdaEnvironment('/tmp/al2023/lib');
const browser=await chromium.launch({executablePath:await engine.executablePath(),args:engine.args,headless:true});
try {
 const page=await browser.newPage({locale:'fr-FR',reducedMotion:'reduce'});
 await page.route('**/*',r=>r.request().url().startsWith('http://localhost:8080/')?r.continue():r.abort());
 for(const [width,height] of [[390,844],[844,390],[1440,900]]){
  await page.setViewportSize({width,height});
  await page.goto('http://localhost:8080/index.html?fete=noel&lang=fr',{waitUntil:'domcontentloaded'});
  for(const id of ['entrees','plats','menus','boissons','cocktails','vins','crepes','desserts']){
   await page.evaluate(id=>{showView('menu');showMenuSection(id,[...document.querySelectorAll('.nav-btn')].find(b=>(b.getAttribute('onclick')||'').includes("'"+id+"'")));},id);
   await page.waitForTimeout(100);
   const failures=await page.evaluate(id=>[...document.querySelectorAll('#'+id+' .panel__title')].flatMap(title=>{
    const cap=title.querySelector(':scope > .xmas-button-snow');
    if(!cap)return [title.textContent+' : neige absente'];
    const before=title.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(title.firstChild);
    const text=range.getBoundingClientRect(),surface=cap.getBoundingClientRect();
    const font=getComputedStyle(title).fontSize;
    cap.style.display='none';const after=title.getBoundingClientRect();cap.style.display='';
    if(before.width!==after.width||before.height!==after.height||getComputedStyle(title).fontSize!==font)return [title.textContent+' : gabarit modifié'];
    if(text.height && text.top<surface.top+7)return [title.textContent+' : neige sur le texte'];
    return [];
   }),id);
   assert.deepEqual(failures,[],id+' '+width);
  }
  console.log('✓ Titres enneigés : toutes les rubriques, sans changement de gabarit ni neige sur les lettres, '+width+'×'+height);
 }
 await page.goto('http://localhost:8080/index.html?fete=aucune&lang=fr');
 assert.equal(await page.locator('.panel__title > .xmas-button-snow').count(),0,'aucune neige hors Noël');
}finally{await browser.close();}
