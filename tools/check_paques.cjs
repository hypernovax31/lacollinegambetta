const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let holiday='paques',carte=false,reduced=false,serial=0,random=.2;
const events={},nodes=[],timers=new Map();
function node(){return {style:{setProperty(k,v){this[k]=v;}},children:[],setAttribute(k,v){this[k]=v;},appendChild(n){this.children.push(n);},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);}};}
const document={hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},createElement:node,body:{appendChild(n){nodes.push(n);}},addEventListener(k,f){events[k]=f;}};
const motion={get matches(){return reduced;},addEventListener(k,f){events.motion=f;}};
const window={innerWidth:1000,innerHeight:844,FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,addEventListener(k,f){events[k]=f;},setInterval(f){events.tick=f;},setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial;},clearTimeout(id){timers.delete(id);}};
function fire(){const[id,t]=[...timers][0];timers.delete(id);t.fn();return t.ms;}
vm.runInNewContext(fs.readFileSync('assets/js/paques.js','utf8'),{window,document,location:{search:'?fete=paques'},Math:{random:()=>random,max:Math.max,min:Math.min}});
assert.equal(nodes.length,1);assert.equal(nodes[0].children.length,31);events.tick();assert.equal(timers.size,1);
// Régression scroll mobile : aucun nouveau nœud, tirage aléatoire ou timer sur resize de hauteur.
const originalLayer=nodes[0],originalParticles=originalLayer.children.slice(),originalTimers=[...timers.keys()];
const originalMid=originalLayer.style['--fall-mid'],originalEnd=originalLayer.style['--fall-end'];
for(const height of [780,730,844,790,844]){
 window.innerHeight=height;events.resize();
 assert.equal(nodes[0],originalLayer,'le scroll ne recrée pas le décor');
 assert.deepEqual(nodes[0].children,originalParticles);
 assert.equal(nodes[0].style['--fall-mid'],originalMid);assert.equal(nodes[0].style['--fall-end'],originalEnd);
 assert.deepEqual([...timers.keys()],originalTimers);
}
fire();assert.equal(nodes.length,2);let track=nodes[1].children[0];
const runningBurrows=nodes[1],runningTimers=[...timers.keys()];
window.innerHeight=760;events.resize();assert.equal(nodes[1],runningBurrows,'le scroll ne coupe pas le lapin');
assert.deepEqual([...timers.keys()],runningTimers);

assert.equal((track.innerHTML.match(/class="easter-articulated-rabbit"/g)||[]).length,1,'un seul lapin');
assert.equal((track.innerHTML.match(/terrier.svg/g)||[]).length,2,'deux vrais terriers');
assert(track.innerHTML.includes('mask="url(#easter-ground-mask)"'),'passage masqué sous le sol');
assert(track.innerHTML.includes('lapin.svg?v=2'));
const firstDeparture=track.style['--depart'],firstArrival=track.style['--arrive'];
assert(Number.parseFloat(track.style['--cross'])<5,'course accélérée');
fire();assert.equal(nodes.length,1);fire();track=nodes[1].children[0];
assert.equal(track.style['--depart'],firstArrival);assert.equal(track.style['--arrive'],firstDeparture);
assert.equal((track.innerHTML.match(/class="easter-articulated-rabbit"/g)||[]).length,1);
document.hidden=true;events.visibilitychange();assert.equal(nodes.length,0);assert.equal(timers.size,0);
document.hidden=false;events.visibilitychange();assert.equal(nodes.length,1);
reduced=true;events.motion();assert.equal(nodes.length,0);assert.equal(timers.size,0);
reduced=false;events.motion();assert.equal(nodes.length,1);
events.pagehide();assert.equal(nodes.length,0);events.pageshow();assert.equal(nodes.length,1);
holiday='noel';events.tick();assert.equal(nodes.length,0);
holiday='paques';carte=true;events.tick();assert.equal(nodes.length,0);
carte=false;window.innerWidth=390;events.resize();assert.equal(nodes[0].children.length,19);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('paques.js?v=3'));assert(html.includes('paques.css?v=3'));
}
const css=fs.readFileSync('assets/css/paques.css','utf8');assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('@media print'));
console.log('✓ Pâques : fleurs/œufs continus, un seul lapin articulé, deux terriers, sens alternés, cycle de vie, densité mobile, cinq pages.');

const rabbit=fs.readFileSync('assets/paques/lapin.svg','utf8');
for(const joint of ['rear-leg','fore-leg','ankle','ears'])assert(rabbit.includes('class="'+joint));
for(const animation of ['rear-stride','fore-stride','ankle','ears'])assert(rabbit.includes('@keyframes '+animation));
assert(css.includes('18%{transform:translate(var(--depart),var(--surface))}'));
assert(css.includes('100%{transform:translate(var(--arrive),var(--underground))}'));
assert(rabbit.includes('prefers-reduced-motion:reduce'));

assert(!css.includes('dvh'),'aucune distance animée dépendante du viewport dynamique');
assert(css.includes('var(--fall-mid)'));assert(css.includes('var(--fall-end)'));
console.log('✓ Scroll mobile : hauteur variable sans redémarrage des particules ni du lapin, distances stables.');
