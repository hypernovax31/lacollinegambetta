const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/js/nouvel-an.js','utf8');
let holiday = 'nouvel-an', count = 0, carte = false, reduced = false, serial = 0, current;
const events = {}, timers = new Map();
let randomValue = .2;
const document = {hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},
  createElement:()=>({style:{},appendChild(){},setAttribute(){},remove(){count--;}}),
  body:{appendChild(node){count++;current=node;}},addEventListener:(key,fn)=>{events[key]=fn;}};
const motion = {get matches(){return reduced;},addEventListener:(key,fn)=>{events.motion=fn;}};
const window = {FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,
  addEventListener:(key,fn)=>{events[key]=fn;},setInterval:(fn)=>{events.tick=fn;},
  setTimeout:(fn,delay)=>{timers.set(++serial,{fn,delay});return serial;},clearTimeout:(id)=>timers.delete(id)};
function fire(){const [id,timer]=timers.entries().next().value;timers.delete(id);timer.fn();return timer.delay;}
vm.runInNewContext(source,{window,document,location:{search:'?fete=nouvel-an'},Math:{random:()=>randomValue}});
assert.equal(count,0,'pas de décor permanent');assert.equal(timers.size,1);
assert(fire()>=2000); assert.equal(count,1);assert.equal(current.className,'from-left');
assert.equal(fire(),4800,'durée maximale comprenant entrée et sortie');assert.equal(count,0);
assert([...timers.values()][0].delay>=12000);
randomValue=.8;fire();assert.equal(current.className,'from-right');
events.tick();assert.equal(count,1,'pas de doublon');
document.hidden=true;events.visibilitychange();assert.equal(count,0);assert.equal(timers.size,0);
document.hidden=false;events.visibilitychange();assert.equal(timers.size,1);
holiday='noel';events.tick();assert.equal(timers.size,0,'Noël inchangé');
holiday='nouvel-an';carte=true;events.tick();assert.equal(timers.size,0);
carte=false;events.pageshow();fire();assert.equal(count,1);
reduced=true;events.motion();assert.equal(count,0);assert.equal(timers.size,0);
reduced=false;events.motion();fire();events.pagehide();assert.equal(count,0);assert.equal(timers.size,0);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');
 assert(html.includes('assets/js/nouvel-an.js?v=2'));
 assert(html.includes('assets/css/nouvel-an.css?v=2'));
}
const svg=fs.readFileSync('assets/nouvel-an/celebration.svg','utf8');
assert(svg.includes('prefers-reduced-motion:reduce'));
assert(!svg.includes('<script'));
assert(!svg.includes('infinite'));
assert(svg.includes('4.8s both'));
for (const color of ['gold','black','silver','ruby','emerald','sapphire']) assert(svg.includes('id="'+color+'"'));
for (const phase of ['confettis','ballons','etincelles']) assert(svg.includes('id="'+phase+'"'));
assert(source.includes('celebration.svg?v=1'));
const css=fs.readFileSync('assets/css/nouvel-an.css','utf8');
assert(css.includes('nouvel-an-pass 4.8s both'));
console.log('✓ Nouvel An : calendrier partagé, absence de doublons, pause onglet masqué, exclusion carte, cinq pages et mouvement réduit.');
