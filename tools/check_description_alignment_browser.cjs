const assert=require('node:assert/strict');
process.env.AWS_EXECUTION_ENV||='AWS_Lambda_nodejs20.x';
const engine=require('@sparticuz/chromium'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:await engine.executablePath(),args:engine.args,headless:true});
 try {
  const page=await browser.newPage({locale:'fr-FR'});
  await page.route('**/*',r=>r.request().url().startsWith('http://localhost:8080/')?r.continue():r.abort());
  for(const [width,height] of [[390,844],[844,390],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.goto('http://localhost:8080/index.html?lang=fr',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{showView('menu');showMenuSection('entrees',[...document.querySelectorAll('.nav-btn')].find(b=>(b.getAttribute('onclick')||'').includes("'entrees'")));});
   const failures=await page.evaluate(()=>[...document.querySelectorAll('#entrees .food-card__note')].flatMap(note=>{
    const r=note.getBoundingClientRect(),name=note.closest('.food-card__lead').querySelector('h5').getBoundingClientRect();
    if(!r.width)return [];
    const content=getComputedStyle(note,'::before').content;
    return Math.abs(r.left-name.left)>1||r.top<name.bottom-1||!['none','normal','""'].includes(content)?[note.textContent]:[];
   }));
   assert.deepEqual(failures,[]);
   console.log('✓ Descriptions sans puce et alignées sous le nom : '+width+'×'+height);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
