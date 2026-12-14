const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/js/chandeleur.js','utf8');
let holiday = 'chandeleur', count = 0, carte = false;
const events = {};
const document = {hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},
  createElement:()=>({setAttribute(){},remove(){count--;}}),body:{appendChild(){count++;}},
  addEventListener:(key,fn)=>{events[key]=fn;}};
const window = {FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},
  addEventListener:(key,fn)=>{events[key]=fn;},setInterval:(fn)=>{events.tick=fn;}};
vm.runInNewContext(source,{window,document,location:{search:'?fete=chandeleur'}});
assert.equal(count,1);
events.tick(); assert.equal(count,1,'pas de doublon');
document.hidden=true;events.visibilitychange();assert.equal(count,0);
document.hidden=false;events.visibilitychange();assert.equal(count,1);
holiday='noel';events.tick();assert.equal(count,0,'Noël inchangé');
holiday='chandeleur';carte=true;events.tick();assert.equal(count,0,'pas de décor dans le document carte');
carte=false;events.pageshow();assert.equal(count,1);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');
 assert(html.includes('assets/js/chandeleur.js?v=1'));
 assert(html.includes('assets/css/chandeleur.css?v=1'));
}
const svg=fs.readFileSync('assets/chandeleur/crepe.svg','utf8');
assert(svg.includes('prefers-reduced-motion:reduce'));
assert(!svg.includes('<script'));
console.log('✓ Chandeleur : calendrier partagé, absence de doublons, pause onglet masqué, exclusion carte, cinq pages et mouvement réduit.');
