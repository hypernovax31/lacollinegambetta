/* Vérification géométrique des prix dans Chromium, portrait/paysage/PC. */
const assert=require('node:assert/strict'),fs=require('node:fs');
process.env.AWS_EXECUTION_ENV=process.env.AWS_EXECUTION_ENV||'AWS_Lambda_nodejs20.x';
const engine=require('@sparticuz/chromium'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:await engine.executablePath(),args:engine.args,headless:true});
 try{
  const page=await browser.newPage({locale:'fr-FR'});
  await page.route('**/*',r=>r.request().url().startsWith('http://localhost:8080/')?r.continue():r.abort());
  for(const [width,height]of [[320,568],[390,844],[844,390],[932,430],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.goto('http://localhost:8080/index.html?fete=noel',{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#cocktails .hh-line__toggle',{state:'attached'});
   const verify=async section=>{
    await page.evaluate(id=>{showView('menu');showMenuSection(id,[...document.querySelectorAll('.nav-btn')].find(b=>(b.getAttribute('onclick')||'').includes("'"+id+"'")));},section);
    await page.waitForTimeout(700);
    const failures=await page.evaluate(section=>{
     const failures=[],selector=section==='boissons'?'.price-line':'.hh-line';
     for(const card of document.querySelectorAll('#'+section+' '+selector)){
      const box=card.getBoundingClientRect();if(!box.width||!box.height)continue;
      const rects=[];
      for(const el of card.querySelectorAll('.price-line__price,.hh-line__price,.hh-line__hh')){
       const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
       if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)failures.push('prix hors carte : '+card.textContent.trim().slice(0,70));
       for(const prev of rects)if(Math.min(prev.right,r.right)-Math.max(prev.left,r.left)>1 && Math.min(prev.bottom,r.bottom)-Math.max(prev.top,r.top)>1)failures.push('deux prix superposés : '+card.textContent.trim().slice(0,50));
       const name=card.querySelector('.price-line__name,.hh-line__name');
       if(name){const nr=name.getBoundingClientRect();if(Math.min(nr.right,r.right)-Math.max(nr.left,r.left)>1 && Math.min(nr.bottom,r.bottom)-Math.max(nr.top,r.top)>1)failures.push('prix sur le nom : '+card.textContent.trim().slice(0,50));}
       rects.push(r);
      }
     }
     for(const list of document.querySelectorAll('#'+section+' .price-list, #'+section+' .hh-list')){
      const cards=[...list.querySelectorAll(selector)].filter(c=>c.getBoundingClientRect().width);
      const heights=cards.map(c=>c.getBoundingClientRect().height);
      if(heights.length && Math.max(...heights)-Math.min(...heights)>1)failures.push('hauteurs différentes dans la rubrique');
      for(const card of cards){
       const r=card.getBoundingClientRect(), parent=card.parentElement;
       const frame=(getComputedStyle(parent).display==='contents'?list:parent).getBoundingClientRect();
       const other=cards.some(c=>c!==card && Math.abs(c.getBoundingClientRect().top-r.top)<1);
       if(!other && getComputedStyle(list).gridTemplateColumns.split(' ').length<2 && Math.abs(r.width-frame.width)>2)failures.push('carte seule trop étroite');
      }
     }return failures;
    },section);
    assert.deepEqual(failures,[],width+'×'+height+' '+section);
   };
   await verify('boissons');await verify('cocktails');
   await page.evaluate(()=>showView('cover'));await verify('boissons');await verify('cocktails');
   fs.mkdirSync('.cache/price-layout',{recursive:true});
   await page.screenshot({path:'.cache/price-layout/cocktails-'+width+'.png'});
   await verify('boissons');await page.screenshot({path:'.cache/price-layout/boissons-'+width+'.png'});
   console.log('✓ Prix dans leur carte et séparés après retour accueil : '+width+'×'+height);

  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
