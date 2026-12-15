const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let holiday='mardi-gras',carte=false,reduced=false,layer=null;
const events={};
function node(){return {style:{},children:[],setAttribute(k,v){this[k]=v;},appendChild(n){this.children.push(n);},remove(){layer=null;}};}
const document={hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},createElement:node,body:{appendChild(n){layer=n;}},addEventListener(k,f){events[k]=f;}};
const motion={get matches(){return reduced;},addEventListener(k,f){events.motion=f;}};
const window={innerWidth:1000,FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,addEventListener(k,f){events[k]=f;},setInterval(f){events.tick=f;}};
vm.runInNewContext(fs.readFileSync('assets/js/mardi-gras.js','utf8'),{window,document,location:{search:'?fete=mardi-gras'},Math});
assert(layer);assert.equal(layer['aria-hidden'],'true');
assert.equal(layer.children.filter(n=>n.className.includes('mg-ribbon')).length,28);
assert.equal(layer.children.filter(n=>n.className.includes('mg-mask')).length,5);
const initial=layer;events.tick();assert.equal(layer,initial,'pas de doublon');
document.hidden=true;events.visibilitychange();assert.equal(layer,null);
document.hidden=false;events.visibilitychange();assert(layer);
reduced=true;events.motion();assert.equal(layer,null);
reduced=false;events.motion();assert(layer);
events.pagehide();assert.equal(layer,null);events.pageshow();assert(layer);
holiday='noel';events.tick();assert.equal(layer,null);
holiday='mardi-gras';carte=true;events.tick();assert.equal(layer,null);
carte=false;events.tick();window.innerWidth=390;events.resize();
assert.equal(layer.children.length,19,'16 serpentins et 3 masques sur mobile');
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('mardi-gras.js?v=1'));assert(html.includes('mardi-gras.css?v=1'));
}
const css=fs.readFileSync('assets/css/mardi-gras.css','utf8');
assert(css.includes('position:fixed;inset:0'));assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('@media print'));
const mask=fs.readFileSync('assets/mardi-gras/masque.svg','utf8');assert(mask.includes('fill-rule="evenodd"'));
console.log('✓ Mardi gras : décor continu, densité PC/mobile, calendrier, mouvement réduit, cycle de vie, cinq pages et yeux ajourés.');
