const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let holiday='saint-patrick',carte=false,reduced=false,visible=true,serial=0;
const events={},nodes=[],timers=new Map();
function node(){return {style:{},children:[],setAttribute(k,v){this[k]=v;},appendChild(n){this.children.push(n);},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);}};}
const frame={getClientRects:()=>visible?[1]:[],getBoundingClientRect:()=>({left:45,right:345,top:200,bottom:500,width:300})};
const document={hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},querySelector:()=>frame,createElement:node,body:{appendChild(n){nodes.push(n);}},addEventListener(k,f){events[k]=f;}};
const motion={get matches(){return reduced;},addEventListener(k,f){events.motion=f;}};
const window={innerWidth:1000,innerHeight:844,FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,addEventListener(k,f){events[k]=f;},setInterval(f){events.tick=f;},setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial;},clearTimeout(id){timers.delete(id);}};
function fire(){const[id,t]=[...timers][0];timers.delete(id);t.fn();return t.ms;}
vm.runInNewContext(fs.readFileSync('assets/js/saint-patrick.js','utf8'),{window,document,location:{search:'?fete=saint-patrick'},Math});
assert.equal(nodes.length,1);assert.equal(nodes[0].children.length,27);assert.equal(timers.size,1);
events.tick();assert.equal(timers.size,1);fire();assert.equal(nodes.length,2);assert.equal(nodes[1].id,'stpatrick-leprechaun');
assert.equal(fire(),6000);assert.equal(nodes.length,1);assert.equal(timers.size,1);
visible=false;fire();assert.equal(nodes.length,1,'pas de lutin hors de la garde');
visible=true;fire();assert.equal(nodes.length,2);events.scroll();assert.equal(nodes.length,1,'apparition annulée si la cible bouge');
document.hidden=true;events.visibilitychange();assert.equal(nodes.length,0);assert.equal(timers.size,0);
document.hidden=false;events.visibilitychange();assert.equal(nodes.length,1);
reduced=true;events.motion();assert.equal(nodes.length,0);assert.equal(timers.size,0);
reduced=false;events.motion();assert.equal(nodes.length,1);
events.pagehide();assert.equal(nodes.length,0);assert.equal(timers.size,0);events.pageshow();assert.equal(nodes.length,1);
holiday='noel';events.tick();assert.equal(nodes.length,0);
holiday='saint-patrick';carte=true;events.tick();assert.equal(nodes.length,0);
carte=false;window.innerWidth=390;events.resize();assert.equal(nodes[0].children.length,15);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('saint-patrick.js?v=1'));assert(html.includes('saint-patrick.css?v=1'));
}
const css=fs.readFileSync('assets/css/saint-patrick.css','utf8');assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('@media print'));
console.log('✓ Saint-Patrick : brise, rares pièces, lutin de 6 s sur garde visible, temporisations, pause/retour, mouvement réduit et cinq pages.');
