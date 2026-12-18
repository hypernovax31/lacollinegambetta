const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const fn=html.slice(html.indexOf('function sizeCoverMedallion() {'),html.indexOf('let __viewSyncRaf'));
let print=false;const section={style:{},offsetHeight:844},cont={clientWidth:358,clientHeight:10},frame={style:{}},page={style:{minHeight:'calc(100svh + 10px)'}};
const document={documentElement:{classList:{contains:()=>print}},getElementById:()=>section,querySelector:s=>s.endsWith('.medallion-container')?cont:s.endsWith('.medallion-frame')?frame:page};
const context={document,window:{innerHeight:844}};vm.createContext(context);vm.runInContext(fn,context);
for(const width of [167,358,612,640])for(const height of [250,420,844]){
 cont.clientWidth=width;cont.clientHeight=20;context.window.innerHeight=height;
 context.sizeCoverMedallion();assert.equal(frame.style.width,width+'px');assert.equal(frame.style.height,width+'px');assert.equal(page.style.minHeight,'');
}
frame.style.width='123px';print=true;context.sizeCoverMedallion();assert.equal(frame.style.width,'123px','aucun changement en carte imprimable');
print=false;section.style.display='none';context.sizeCoverMedallion();assert.equal(frame.style.width,'123px','garde masquée inchangée');
const css=fs.readFileSync('assets/css/cover-medallion-size.css','utf8');
assert(css.includes('@media screen'));assert(css.includes('width:100%!important'));assert(css.includes('aspect-ratio:1 / 1!important'));assert(!css.includes('100svh -'));assert(html.includes('cover-medallion-size.css?v=4'));
console.log('✓ Médaillon : dimension fondée sur la largeur à toute hauteur, carré, garde défilante, exclusion impression et vue masquée.');

assert(css.includes('width:min(100%,380px)!important'));
assert(css.includes('width:min(100%,300px)!important'));
assert(css.includes('@media screen and (max-width:640px)'));

assert(css.includes('#cover-section .cover-page .medallion-container {'),'priorité suffisante face au sélecteur adjacent historique');
