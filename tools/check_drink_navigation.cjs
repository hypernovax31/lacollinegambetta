const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{url:'https://lacollinegambetta.com/?fete=noel',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window;Object.defineProperty(w.document,'readyState',{value:'complete'});
w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};
const scripts=[...w.document.querySelectorAll('script:not([src])')].map(s=>s.textContent);
w.eval(scripts.find(s=>s.includes('Chaque fiche porteuse')));console.log('✓ Montage des tiroirs réels');
const cards=['#cocktails .hh-line--photo','#boissons .price-line--photo','#plats .food-card--photo'].map(s=>w.document.querySelector(s));
assert(cards.every(Boolean),'trois familles de cartes présentes');
w.__menuSwitchGen=0;w.sizeCoverMedallion=()=>{};w.syncTopControlsHeight=()=>{};w.syncMenuNavHints=()=>{};w.menuNavNudge=()=>{};
w.eval(html.slice(html.indexOf('let __viewSyncRaf = 0;'),html.indexOf('function centerMenuNavButton')));
const originalImages=cards.map(c=>c.querySelector('img'));
for(let i=0;i<3;i++){
 cards.forEach(c=>{c.querySelector(':scope > button').click();assert.equal(c.querySelector(':scope > button').getAttribute('aria-expanded'),'true');assert(c.querySelector('img').getAttribute('src'));});
 w.showView('cover');
 assert.equal(w.document.getElementById('interior-menu').style.display,'none');
 w.showView('menu');
 cards.forEach((c,index)=>{assert.equal(c.querySelector(':scope > button').getAttribute('aria-expanded'),'false');assert(!/--open/.test(c.className));assert.equal(c.querySelector('img'),originalImages[index]);assert.equal(c.querySelectorAll('img').length,1);});
}
console.log('✓ Trois cycles ouverture/fermeture, mêmes images');
// Défilement différé annulé après navigation, avant les deux RAF.
let scrolls=0,queue=[];w.scrollTo=()=>scrolls++;w.requestAnimationFrame=fn=>{queue.push(fn);return queue.length;};
w.eval(scripts.find(s=>s.includes('window.__lcgScrollOpenedIntoView =')));
w.document.querySelector('#cocktails').classList.add('active');
w.__lcgScrollOpenedIntoView(cards[0]);w.__lcgCancelPhotoScroll();
for(let i=0;i<2;i++){const batch=queue;queue=[];batch.forEach(fn=>fn());}assert.equal(scrolls,0);
// Neige sur la carte encadrée, jamais sur son bouton intérieur.
w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({}, {get:()=>()=>{}});
w.setInterval=()=>0;w.setTimeout=()=>0;
w.eval(fs.readFileSync('assets/js/fetes-medaillon.js','utf8'));
w.FeteMedaillon.aujourdhui=()=>new w.Date('2026-12-15T12:00:00Z');
w.eval(fs.readFileSync('assets/js/christmas.js','utf8'));
cards.forEach(c=>{assert.equal(c.querySelectorAll(':scope > .xmas-button-snow').length,1);assert.equal(c.querySelectorAll(':scope > button > .xmas-button-snow').length,0);});
assert(html.includes("view === 'cover' && window.LCGClosePhotoPanels"));
assert(html.includes('__menuSwitchGen++;\n  if (window.__lcgCancelPhotoScroll)'));
dom.window.close();console.log('✓ Boissons/cocktails/plats : neige sur le cadre, images conservées après 3 retours, états fermés cohérents et défilement annulé.');
