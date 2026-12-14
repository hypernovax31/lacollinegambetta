const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/js/nouvel-an.js','utf8');
let holiday='nouvel-an',carte=false,reduced=false,layer=null;
const events={};
function node(){return {style:{setProperty(){}},children:[],setAttribute(){},appendChild(n){this.children.push(n);},remove(){layer=null;}};}
const document={hidden:false,readyState:'complete',documentElement:{classList:{contains:()=>carte}},createElement:node,body:{appendChild(n){layer=n;}},addEventListener(k,f){events[k]=f;}};
const motion={get matches(){return reduced;},addEventListener(k,f){events.motion=f;}};
const window={innerWidth:1000,FeteMedaillon:{choisir:()=>({id:holiday}),aujourdhui:()=>({})},matchMedia:()=>motion,addEventListener(k,f){events[k]=f;},setInterval(f){events.tick=f;}};
vm.runInNewContext(source,{window,document,location:{search:'?fete=nouvel-an'},Math});
assert(layer);assert.equal(layer.children.length,3);
assert.deepEqual(layer.children.map(g=>g.children.length),[42,12,144]);
for (const balloon of layer.children[1].children) {
 assert(balloon.innerHTML.includes('stop-opacity=".43"'));
 assert(balloon.innerHTML.includes('stop-opacity=".85"'));
 assert(balloon.innerHTML.includes('-sheen'));
}
const initial=layer;events.tick();assert.equal(layer,initial,'pas de doublon');
const balloons=layer.children[1].children.map(n=>n.innerHTML).join('');
for(const color of ['#e8bb54','#292832','#d7dce5','#c72c50','#169873','#3975d5'])assert(balloons.includes(color));
document.hidden=true;events.visibilitychange();assert.equal(layer,null);
document.hidden=false;events.visibilitychange();assert(layer);
reduced=true;events.motion();assert.equal(layer,null);
reduced=false;events.motion();assert(layer);
events.pagehide();assert.equal(layer,null);events.pageshow();assert(layer);
holiday='noel';events.tick();assert.equal(layer,null);
holiday='nouvel-an';carte=true;events.tick();assert.equal(layer,null);
carte=false;window.innerWidth=390;events.tick();assert.equal(layer.children[0].children.length,24);
assert.equal(layer.children[1].children.length,6);assert.equal(layer.children[2].children.length,80);
for(const page of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const html=fs.readFileSync(page,'utf8');assert(html.includes('nouvel-an.js?v=6'));assert(html.includes('nouvel-an.css?v=5'));
}
const css=fs.readFileSync('assets/css/nouvel-an.css','utf8');
assert(css.includes('position:fixed;inset:0'));assert(css.includes('pointer-events:none'));assert(css.includes('60s linear infinite'));assert(css.includes('animation-delay:20s'));assert(css.includes('animation-delay:40s'));
console.log('✓ Nouvel An plein écran : trois phases continues, six couleurs, densité mobile, cycle de vie et cinq pages.');
