const {JSDOM}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
for(const [name,ua,platform,touch,mobileApple]of [
 ['PC','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Win32',0,false],
 ['Mac','Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)','MacIntel',0,false],
 ['iPhone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)','iPhone',5,true],
 ['iPad','Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)','MacIntel',5,true],
 ['Android','Mozilla/5.0 (Linux; Android 15)','Linux armv8l',5,false]]){
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://lacollinegambetta.com/',runScripts:'outside-only'}),w=dom.window;
 for(const [key,value]of Object.entries({userAgent:ua,platform,maxTouchPoints:touch}))Object.defineProperty(w.navigator,key,{value});
 w.eval(fs.readFileSync('assets/js/itineraire.js','utf8'));
 w.document.querySelector('[data-metro-route]').click();
 const g=new URL(w.document.querySelector('.itin__app--google').href);
 assert(g.searchParams.get('destination').includes('Station Gambetta'));
 assert.equal(g.searchParams.get('travelmode'),'transit');
 assert.equal(w.document.querySelector('.itin__app--ratp').href,'https://www.ratp.fr/itineraires');
 const plans=w.document.querySelector('.itin__app--plans');assert.equal(!!plans,mobileApple);
 if(plans){const url=new URL(plans.href);assert(url.searchParams.get('daddr').includes('Station Gambetta'));assert.equal(url.searchParams.get('dirflg'),'r');}
 for(const el of w.document.querySelectorAll('.itin__app'))assert(el.href.startsWith('https://'));
 dom.window.close();console.log('✓ '+name+' : destination métro, transports, liens HTTPS, pas de boutique à la place du trajet.');
}
