const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),vm=require('node:vm');
const d=new JSDOM(fs.readFileSync('index.html','utf8')).window.document;
assert.equal(d.querySelectorAll('.epiphany-crown').length,2);
for(const target of ['.interior-header','.medallion-frame']) {
 const image=d.querySelector(target+' > .epiphany-crown');assert(image,target);
 assert.equal(image.alt,'');assert.equal(image.getAttribute('aria-hidden'),'true');
 assert.equal(image.getAttribute('src'),'assets/epiphanie/couronne.svg?v=2');
}
const css=fs.readFileSync('assets/css/epiphanie.css','utf8');
assert(css.includes('fete-epiphanie-active:not(.carte-doc)'));
assert(css.includes('pointer-events:none'));
assert(css.includes('width:76%'));
assert(css.includes('left:12%;top:-1%'));
assert.equal(d.querySelectorAll('#cover-section .epiphany-crown').length,1);
assert.equal(d.querySelectorAll('#titre-principal .epiphany-crown').length,0);
assert(css.includes('@media print'));
assert(!css.includes('animation:'));
const context={URLSearchParams,Intl,Date};vm.createContext(context);
vm.runInContext(fs.readFileSync('assets/js/fetes-medaillon.js','utf8'),context);
assert.equal(context.FeteMedaillon.choisir('?fete=epiphanie').id,'epiphanie');
assert.equal(context.FeteMedaillon.choisir('?fete=0'),null);
console.log('✓ Épiphanie : couronnes sur médaillon seul sur la garde et titre de la carte, décor saisonnier sans interaction, reflets discrets, aperçu et désactivation.');

const svg=fs.readFileSync('assets/epiphanie/couronne.svg','utf8');
const crown=new JSDOM(svg,{contentType:'image/svg+xml'}).window.document;
assert.equal(crown.querySelectorAll('.gem-reflection').length,5);
assert(svg.includes('prefers-reduced-motion:reduce'));
for(let i=0;i<5;i++)assert(svg.includes('@keyframes gem-light-'+i));
console.log('✓ Cinq pierres à éclats irréguliers indépendants ; mouvement réduit respecté.');
