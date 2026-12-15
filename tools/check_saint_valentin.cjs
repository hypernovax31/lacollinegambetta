const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let holiday='saint-valentin',reduced=false,carte=false,visible=true,serial=0,launched=0;
const timers=new Map(),events={},nodes=[];
function node(){return {style:{},children:[],classList:{add(){}},setAttribute(){},appendChild(n){this.children.push(n);},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);},animate(frames,options){launched++;assert.equal(options.duration,850);assert(frames[1].transform.includes('rotate('));return {cancel(){}};}};}
const logo={getClientRects:()=>visible?[1]:[],getBoundingClientRect:()=>({width:200,top:200,bottom:400,left:300,right:500})};
const document={hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},getElementById:()=>logo,createElement:node,body:{appendChild(n){nodes.push(n);}},addEventListener(k,f){events[k]=f;}};
const motion={get matches(){return reduced;},addEventListener(k,f){events.motion=f;}};
const window={innerWidth:1000,innerHeight:800,FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,addEventListener(k,f){events[k]=f;},setInterval(f){events.tick=f;},setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial;},clearTimeout(id){timers.delete(id);}};
function fire(){let [id,t]=[...timers].sort((a,b)=>a[1].ms-b[1].ms)[0];timers.delete(id);t.fn();}
vm.runInNewContext(fs.readFileSync('assets/js/saint-valentin.js','utf8'),{window,document,location:{search:'?fete=saint-valentin'},Math});
assert.equal(nodes.length,1);assert.equal(nodes[0].children.length,38);
assert.equal(timers.size,1);events.tick();assert.equal(timers.size,1,'pas de minuteur dupliqué');
fire();assert.equal(nodes.length,2,'Cupidon présent lorsque la cible est visible');
fire();assert.equal(launched,1,'Flèche lancée vers les coordonnées du logo');
fire();assert.equal(nodes[1].children.at(-1).className,'valentine-impact');
events.scroll();assert.equal(nodes.length,1,'Acteurs retirés si la cible bouge');assert.equal(timers.size,1);
visible=false;fire();assert.equal(nodes.length,1,'Pas de Cupidon hors de la garde');
document.hidden=true;events.visibilitychange();assert.equal(nodes.length,0);assert.equal(timers.size,0);
document.hidden=false;events.visibilitychange();assert.equal(nodes.length,1);
reduced=true;events.motion();assert.equal(nodes.length,0);assert.equal(timers.size,0);
reduced=false;holiday='noel';events.tick();assert.equal(nodes.length,0);
holiday='saint-valentin';carte=true;events.tick();assert.equal(nodes.length,0);
carte=false;window.innerWidth=390;events.pageshow();assert.equal(nodes[0].children.length,22);
events.pagehide();assert.equal(nodes.length,0);assert.equal(timers.size,0);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('saint-valentin.js?v=1'));assert(html.includes('saint-valentin.css?v=1'));
}
const css=fs.readFileSync('assets/css/saint-valentin.css','utf8');assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('@media print'));
console.log('✓ Saint-Valentin : pétales continus, densité mobile, Cupidon ciblé, flèche/impact, annulation au défilement, cycle de vie, cinq pages.');
