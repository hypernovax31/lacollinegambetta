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
fire();assert.equal(nodes.length,2);let track=nodes[1].children[0];assert.equal(track.children.length,4,'deux trous et deux lapins');
assert(track.children[2].style.cssText.includes('--face:1'));assert(track.children[3].style.cssText.includes('--face:-1'));
assert(track.children[0].src.includes('terrier.svg'));assert(track.children[2].children[0].src.includes('lapin.svg'));
fire();assert.equal(nodes.length,1);random=.8;fire();assert.equal(nodes[1].children[0].children.length,3,'deux trous et un lapin');
document.hidden=true;events.visibilitychange();assert.equal(nodes.length,0);assert.equal(timers.size,0);
document.hidden=false;events.visibilitychange();assert.equal(nodes.length,1);
reduced=true;events.motion();assert.equal(nodes.length,0);assert.equal(timers.size,0);
reduced=false;events.motion();assert.equal(nodes.length,1);
events.pagehide();assert.equal(nodes.length,0);events.pageshow();assert.equal(nodes.length,1);
holiday='noel';events.tick();assert.equal(nodes.length,0);
holiday='paques';carte=true;events.tick();assert.equal(nodes.length,0);
carte=false;window.innerWidth=390;events.resize();assert.equal(nodes[0].children.length,19);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('paques.js?v=1'));assert(html.includes('paques.css?v=1'));
}
const css=fs.readFileSync('assets/css/paques.css','utf8');assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('@media print'));
console.log('✓ Pâques : fleurs/œufs continus, un ou deux lapins, deux terriers, sens alternés, cycle de vie, densité mobile, cinq pages.');
