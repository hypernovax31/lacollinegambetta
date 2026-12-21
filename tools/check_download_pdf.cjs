/* Après build_carte.py : comparer les lignes des pages corrigées au site. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const site=new JSDOM(fs.readFileSync('index.html','utf8')).window.document;
const print=new JSDOM(fs.readFileSync('carte.html','utf8')).window.document;
const norm=s=>s.replace(/\s+/g,' ').trim();
const titles=n=>[...n.querySelectorAll('.panel__title')].map(e=>norm(e.textContent));
const p2=print.querySelector('#carte-p2'),p3=print.querySelector('#carte-p3');
assert.deepEqual(titles(p2),['Entrées','Planches & croques','Omelettes','Salades']);
assert.deepEqual(titles(p3),['Plats','Burgers','Pâtes','Couscous']);
assert.equal(print.querySelectorAll('.print-page').length,9);
const name=c=>{const n=c.querySelector('.food-card__head h5,.price-line__name').cloneNode(true);n.querySelectorAll('.carte-inline-note').forEach(e=>e.remove());return norm(n.textContent);};
const lines=root=>[...root.querySelectorAll('.food-card,.price-line')].map(c=>({
 name:name(c),
 price:norm(c.querySelector('.food-card__head strong,.price-line__price').textContent),
 // Les notes boissons sont remontées à côté du nom dans le PDF.
 notes:[...c.querySelectorAll('.food-card__note,.price-list__note,.carte-inline-note')].map(e=>norm(e.textContent)).join('|')
})).sort((a,b)=>a.name.localeCompare(b.name));
const expected=lines(site.querySelector('#entrees')).concat(lines(site.querySelector('#plats'))).sort((a,b)=>a.name.localeCompare(b.name));
const actual=lines(p2).concat(lines(p3)).sort((a,b)=>a.name.localeCompare(b.name));
assert.deepEqual(actual,expected,'aucun plat/description/prix perdu ou doublé');
assert.deepEqual(lines(print.querySelector('#carte-p5')),lines(site.querySelector('#boissons')),'boissons identiques');
const drinks=[...print.querySelectorAll('#carte-p5 .price-line')].map(name);
assert.equal(drinks.indexOf('Supplément Sirop'),drinks.indexOf('Sirop à l’eau')+1);
assert(p3.textContent.includes('vendredi et samedi (midi et soir)'));
console.log('✓ PDF : 9 pages ; salades fin p2 ; six couscous fin p3 ; plats/descriptions/prix conformes au site ; sirops dans le bon ordre');

const flow=p3.querySelector('.tab-flow');
assert(flow.lastElementChild.matches('.panel--accent'),'Le bandeau frites doit fermer la page 3');
assert.equal(flow.lastElementChild.previousElementSibling.querySelector('.panel__title').textContent,'Couscous');
const cover=print.querySelector('#carte-p1');
assert(cover.querySelector('#medallion-web').getAttribute('href').startsWith('assets/cover/medaillon-logo-noir-brillant.svg'));
assert(!cover.querySelector('.epiphany-crown,script'),'Aucun thème de fête sur la couverture');
console.log('✓ Médaillon original sans thème ; bandeau frites dernier bloc après couscous');

assert(cover.querySelector('.cover-action > svg.pdf-menu-gold linearGradient#pdfMenuGold'));
assert(cover.querySelector('.cover-action > svg.pdf-menu-gold linearGradient#pdfMenuShine'));
assert.equal(cover.querySelector('.cover-action').getAttribute('href'),'https://lacollinegambetta.com/index.html#menu-nav-anchor');
console.log('✓ Bouton de couverture : fond or et reflet vectoriels, lien conservé');
const gold=cover.querySelector('#pdfMenuGold');
assert.deepEqual([...gold.querySelectorAll('stop')].map(s=>[s.getAttribute('offset')||'0',s.getAttribute('stop-color')]),[['0','#d4a634'],['.35','#faf5d6'],['.64','#e7dfb4'],['1','#b2821b']]);
assert(site.querySelector('style') || site.querySelector('link'));
assert(fs.readFileSync('index.html','utf8').includes('linear-gradient(120deg,#d4a634,#faf5d6 35%,#e7dfb4 64%,#b2821b)'),'Le dégradé de référence du site a changé : resynchroniser le PDF');
assert.equal(gold.getAttribute('gradientUnits'),'userSpaceOnUse');
assert.equal(gold.getAttribute('x1'),'31.143594');
assert.equal(gold.getAttribute('y2'),'117.942286');
console.log('✓ Dégradé PDF synchronisé avec les quatre couleurs, positions et angle des boutons crêpes du site');
