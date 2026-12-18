const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
async function check(kind){
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://lacollinegambetta.com/',runScripts:'outside-only'}),w=dom.window;
 let success,error,calls=0,requests=[],target='',opened=0;
 Object.defineProperty(w.navigator,'geolocation',{value:{getCurrentPosition:(ok,ko)=>{calls++;success=ok;error=ko;}}});
 w.open=()=>{opened++;return {opener:{},closed:false,location:{replace:url=>target=url}};};
 w.fetch=async(url,options)=>{
  requests.push(url);assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
  if(kind==='network')throw Error('offline');
  return {ok:true,json:async()=>({features:[{properties:{name:'8 Place de l’Hôtel de Ville',postcode:'75004',city:'Paris',distance:kind==='distant'?900:17}}]})};
 };
 w.eval(fs.readFileSync('assets/js/itineraire.js','utf8'));
 assert.equal(calls,0);assert.equal(requests.length,0);
 w.document.querySelector('[data-metro-route]').click();assert.equal(calls,1);
 // Clic immédiat avant que le GPS ne réponde : doit attendre sans partir vers RATP vide.
 w.document.querySelector('.itin__app--ratp').click();assert.equal(opened,1);assert.equal(target,'');assert.equal(requests.length,0);
 if(kind==='denied')error({code:1});else success({coords:{latitude:48.8566,longitude:2.3522}});
 await new Promise(r=>setTimeout(r,10));
 if(kind==='success'){
  assert.equal(decodeURIComponent(new URL(target).pathname),'/itineraires/8 Place de l’Hôtel de Ville_ 75004 Paris&Gambetta_ 75020 Paris');
  const query=new URL(requests[0]);assert.equal(query.searchParams.get('lat'),'48.8566');assert.equal(query.searchParams.get('lon'),'2.3522');
 }else{
  const u=new URL(target);assert.equal(u.hostname,'www.google.com');assert(u.searchParams.get('destination').includes('Station Gambetta'));
  if(kind==='denied'){assert.equal(requests.length,0);assert.equal(u.searchParams.get('origin'),null);}else assert.equal(u.searchParams.get('origin'),'48.8566,2.3522');
 }
 dom.window.close();console.log('✓ RATP GPS : '+kind+' (attente autorisation, destination et repli).');
}
(async()=>{for(const kind of ['success','denied','network','distant'])await check(kind);})().catch(e=>{console.error(e);process.exitCode=1});
