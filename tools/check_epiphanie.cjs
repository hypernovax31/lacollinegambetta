const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),vm=require('node:vm');
const d=new JSDOM(fs.readFileSync('index.html','utf8')).window.document;
assert.equal(d.querySelectorAll('.epiphany-crown').length,3);
for(const target of ['#titre-principal','.interior-header','.medallion-frame']) {
 const image=d.querySelector(target+' > .epiphany-crown');assert(image,target);
 assert.equal(image.alt,'');assert.equal(image.getAttribute('aria-hidden'),'true');
 assert.equal(image.getAttribute('src'),'assets/epiphanie/couronne.svg?v=1');
}
const css=fs.readFileSync('assets/css/epiphanie.css','utf8');
assert(css.includes('fete-epiphanie-active:not(.carte-doc)'));
assert(css.includes('pointer-events:none'));
assert(css.includes('width:100%'));
assert(css.includes('@media print'));
assert(!css.includes('animation:'));
const context={URLSearchParams,Intl,Date};vm.createContext(context);
vm.runInContext(fs.readFileSync('assets/js/fetes-medaillon.js','utf8'),context);
assert.equal(context.FeteMedaillon.choisir('?fete=epiphanie').id,'epiphanie');
assert.equal(context.FeteMedaillon.choisir('?fete=0'),null);
console.log('✓ Épiphanie : couronnes sur médaillon et deux titres, décor saisonnier sans interaction ni animation, aperçu et désactivation.');
