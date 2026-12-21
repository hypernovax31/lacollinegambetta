const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT,f),'utf8');
const pages = ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html'];
function setup(file,query='',options={}) {
  const dom = new JSDOM(read(file),{url:'https://lacollinegambetta.com/'+file+query,runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window,frames=new Map(),timeouts=new Map(),motionListeners=[];let id=0,seasonCheck,draws=0,strokes=0,segments=0;
  const motion={matches:!!options.reduced,addEventListener:(name,fn)=>motionListeners.push(fn)};
  w.matchMedia=()=>motion;
  w.innerWidth=390;w.innerHeight=844;w.devicePixelRatio=3;
  Object.defineProperty(w.navigator,'connection',{value:{saveData:!!options.eco,addEventListener(){}}});
  if(options.printView)w.document.documentElement.classList.add('carte-doc');
  w.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};
  w.cancelAnimationFrame=id=>frames.delete(id);
  w.setTimeout=(fn,delay)=>{timeouts.set(++id,{fn,delay});return id;};w.clearTimeout=id=>timeouts.delete(id);
  w.setInterval=fn=>{seasonCheck=fn;return 1;};
  const ctx = new Proxy({}, {get:(_,k)=>k==='fill'?()=>draws++:k==='stroke'?()=>strokes++:k==='lineTo'?()=>segments++:()=>{}});
  w.HTMLCanvasElement.prototype.getContext=()=> options.noContext?null:ctx;
  w.eval(read('assets/js/fetes-medaillon.js'));
  let date = new w.Date(options.date || '2026-12-15T12:00:00Z');
  w.FeteMedaillon.aujourdhui=()=>date;
  w.eval(read('assets/js/christmas.js'));
  return {dom,w,frames,timeouts,motion,motionListeners,draws:()=>draws,strokes:()=>strokes,segments:()=>segments,
    frame:()=>{for(const [id,fn]of [...frames]){frames.delete(id);fn(w.performance.now()+17);}},
    season:iso=>{date=new w.Date(iso);seasonCheck();},
    hidden:value=>{Object.defineProperty(w.document,'hidden',{configurable:true,value});w.document.dispatchEvent(new w.Event('visibilitychange'));}};
}
for(const file of pages) {
  assert.equal((read(file).match(/src="assets\/js\/christmas\.js\?/g)||[]).length,1);
  assert(read(file).includes('href="assets/css/christmas.css?'));
  const t=setup(file),{w}=t;
  assert(w.__xmas.active);
  assert(w.document.querySelectorAll('.xmas-button-snow').length>0,'boutons enneigés');
  assert.equal(w.document.querySelector('#xmas-sleigh .xmas-button-snow'),null);
  for(const title of w.document.querySelectorAll('.panel__title')) assert.equal(title.querySelectorAll(':scope > .xmas-button-snow').length,1,'un dépôt par titre de rubrique');
  const cap=w.document.querySelector('.xmas-button-snow');assert.equal(cap.getAttribute('aria-hidden'),'true');
  assert.equal(w.document.querySelectorAll('#xmas-snow').length,1);
  assert.equal(w.document.querySelector('#xmas-snow').getAttribute('aria-hidden'),'true');
  assert(w.__xmas.flakeCount()>=28);
  assert.equal(t.frames.size,1);t.frame();assert(t.draws()>0);assert(t.strokes()>0,'Mélange de points et flocons');assert.equal(t.segments(),t.strokes()*3,'Trois traits traversants forment six branches');
  w.__xmas.resume();w.__xmas.resume();assert.equal(t.frames.size,1,'Pas de boucle doublée');
  t.hidden(true);assert.equal(t.frames.size,0);t.hidden(false);assert.equal(t.frames.size,1);
  w.dispatchEvent(new w.Event('pagehide'));assert.equal(t.frames.size,0);
  w.dispatchEvent(new w.Event('pageshow'));assert.equal(t.frames.size,1);
  w.innerWidth=1440;w.innerHeight=900;w.dispatchEvent(new w.Event('resize'));
  for(const [id,timer]of [...t.timeouts])if(timer.delay===180){t.timeouts.delete(id);timer.fn();}
  assert.equal(w.document.querySelector('#xmas-snow').style.width,'1440px');
  w.dispatchEvent(new w.Event('beforeprint'));assert.equal(w.document.querySelector('#xmas-snow'),null);assert.equal(w.document.querySelector('.xmas-button-snow'),null);assert.equal(t.frames.size,0);
  w.dispatchEvent(new w.Event('afterprint'));assert.equal(w.document.querySelectorAll('#xmas-snow').length,1);
  t.motion.matches=true;t.motionListeners.forEach(fn=>fn());assert.equal(t.frames.size,0);assert.equal(w.document.querySelector('#xmas-snow'),null);
  t.motion.matches=false;t.motionListeners.forEach(fn=>fn());assert.equal(t.frames.size,1);
  w.__xmas.fly({dir:'rtl',duration:1000});t.frame();assert(w.document.querySelector('#xmas-sleigh').classList.contains('flip'));
  t.season('2026-11-15T12:00:00Z');assert.equal(w.__xmas.active,false);assert.equal(w.document.querySelector('.xmas-button-snow'),null);assert.equal(t.frames.size,0);
  t.season('2026-12-15T12:00:00Z');assert(w.__xmas.active);assert.equal(w.document.querySelectorAll('#xmas-snow').length,1);
  t.dom.window.close();console.log('✓ Neige et traîneau :',file,'(mobile/bureau, pause, retour, impression, mouvement réduit, calendrier)');
}
for(const query of ['?noel=1','?fete=noel','?fete=christmas','?xmas=1']) {
  const t=setup('reservation.html',query,{date:'2026-10-12T12:00:00Z'});assert(t.w.__xmas.active,query);t.dom.window.close();
}
for(const [query,options]of [['?fete=0',{}],['?fetes=0',{}],['?noel=0',{}],['?fete=halloween',{}],['',{date:'2026-11-30T12:00:00Z'}],['',{date:'2026-12-26T12:00:00Z'}],['',{reduced:true}],['',{printView:true}]]) {
  const t=setup('index.html',query,options);assert.equal(t.w.__xmas.active,false,query+JSON.stringify(options));assert.equal(t.frames.size,0);assert.equal(t.w.document.querySelector('#xmas-snow'),null);t.dom.window.close();
}
{
  const t=setup('index.html','',{eco:true});assert.equal(t.w.__xmas.flakeCount(),18);assert.equal(t.w.document.querySelector('canvas#xmas-snow').width,468);t.dom.window.close();
}
{
  const t=setup('index.html','',{noContext:true});assert.equal(t.frames.size,0);assert.equal(t.w.document.querySelector('#xmas-snow'),null);t.dom.window.close();
}
assert(/@media print/.test(read('assets/css/christmas.css')));
assert(/prefers-reduced-motion/.test(read('assets/css/christmas.css')));
console.log('✓ Aperçus, désactivation, limites Noël, économie de données, canvas indisponible : OK.');

// Le logo ne doit pas contenir de neige figée devant son lettrage.
{
  const logo=new JSDOM(read('assets/cover/medaillon-logo-noel-full.svg'),{contentType:'image/svg+xml'});
  const doc=logo.window.document;
  assert.equal(doc.querySelectorAll('g[transform] > path[fill="#ffffff"]').length,0,'Pas de points blancs fixes sur les lettres');
  assert(doc.querySelector('#or') && doc.querySelector('#feuillage'),'Lettrage doré et feuillage conservés');
  assert.equal(doc.querySelectorAll('path[stroke="#ffffff"]').length,0,'Courbes blanches ondulées retirées des collines');
  logo.window.close();
  const t=setup('index.html','?fete=noel');
  const F=t.w.FeteMedaillon;
  assert(F.href(F.choisir('?fete=noel')).endsWith('?v=202612-snow-v6'),'Nouvelle version du logo, sans ancien cache');
  t.dom.window.close();
  console.log('✓ Logo Noël : points figés retirés, autres ornements et rafraîchissement du cache préservés.');
}

// Intégration de la version originale validée : cadeaux dans les deux sens.
for(const dir of ['ltr','rtl']){
 const t=setup('index.html','?fete=noel'),w=t.w,animations=[];
 w.Element.prototype.animate=function(frames,options){const a={cancel(){this.cancelled=true;}};animations.push(a);assert.equal(frames.length,41);assert(options.duration>=1800);return a;};
 w.__xmas.fly({dir,duration:19000});
 const button=w.document.querySelector('#xmas-sleigh');
 assert.equal(button.tagName,'BUTTON');assert(button.querySelector('img').src.includes('noel-original/traineau.svg?v=4'));
 button.click();assert.equal(w.document.querySelectorAll('.xmas-gift').length,5);
 for(let i=0;i<15;i++)button.click();assert.equal(w.document.querySelectorAll('.xmas-gift').length,50);
 animations[0].onfinish();assert.equal(w.document.querySelectorAll('.xmas-gift').length,49);
 t.hidden(true);assert.equal(w.document.querySelectorAll('.xmas-gift').length,0);assert(animations[1].cancelled);
 w.history.replaceState({},'', '/index.html');t.season('2026-11-15T12:00:00Z');assert.equal(w.document.querySelector('#xmas-gifts'),null);
 t.dom.window.close();
}
console.log('✓ Noël validé : bouton et cinq cadeaux au clic, deux sens, cap, nettoyage et retrait hors Noël.');

const snowCSS=read('assets/css/christmas.css');
assert(snowCSS.includes('position:absolute;inset:-1px;border-radius:inherit;'),'neige contenue dans le contour du bouton');
assert(snowCSS.includes('background-position:center -4px'),'assise commune des amas');
assert(!/\.xmas-button-snow\s*\{[^}]*top:-/.test(snowCSS),'aucun amas déporté hors du bouton');
console.log('✓ Congères boutons : découpage aux coins arrondis, sans débordement flottant.');

for(let i=0;i<3;i++)assert(read('assets/noel-original/bouton-neige-'+i+'.svg').includes('M0 0H100V15'),'neige pleine dès le bord supérieur');
