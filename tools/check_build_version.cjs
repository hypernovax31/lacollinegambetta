const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('assets/js/build-version.js','utf8');
async function check(value,fail=false){
  const dom=new JSDOM(html,{url:'https://lacollinegambetta.com/',runScripts:'outside-only'}),w=dom.window;
  const node=w.document.querySelector('#site-build-version');
  assert.equal(node.parentElement.id,'cover-more');
  assert(node.previousElementSibling.matches('.legal-bottom-nav--cover'));
  assert.equal(node.previousElementSibling.lastElementChild.getAttribute('href'),'confidentialite.html');
  assert.equal(node.parentElement.lastElementChild,node);
  assert.equal(w.document.querySelectorAll('#site-build-version').length,1);
  assert.equal(node.textContent,'2612141618');
  assert.equal(node.getAttribute('translate'),'no');
  w.fetch=async(url,options)=>{assert.equal(url,'build-version.txt');assert.equal(options.cache,'no-store');if(fail)throw Error('offline');return{ok:true,text:async()=>value};};
  w.eval(script);await new Promise(r=>setTimeout(r,0));
  const expected=!fail&&/^\d{10}$/.test(value.trim())?value.trim():'2612141618';
  assert.equal(node.textContent,expected);
  node.textContent='2612141618';w.dispatchEvent(new w.Event('lcg-lang-changed'));
  assert.equal(node.textContent,expected);
  dom.window.close();
}
(async()=>{
  await check('2612141625\n');await check('---\nlayout: null\n---\n{{ site.time }}');await check('',true);
  assert(fs.readFileSync('_config.yml','utf8').includes('timezone: Europe/Paris'));
  assert(fs.readFileSync('build-version.txt','utf8').includes('{{ site.time | date: "%y%m%d%H%M" }}'));
  assert(!fs.existsSync('.nojekyll'));
  console.log('✓ Horodatage de publication : format, source Jekyll, fuseau Paris, absence de cache, langues et repli hors ligne.');
})().catch(e=>{console.error(e);process.exitCode=1;});
