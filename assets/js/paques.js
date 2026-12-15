/* Décor SVG de Pâques : œufs, fleurs et lapins entre deux terriers. */
(function(){
 'use strict';if(window.__lcgEaster)return;window.__lcgEaster=true;
 var layer=null,burrows=null,next=0,end=0,leaving=false,lastDirection=false;
 var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 function rand(a,b){return a+Math.random()*(b-a);}
 function allowed(){var F=window.FeteMedaillon,f=F&&F.choisir(location.search,F.aujourdhui());return !leaving&&!document.hidden&&!(motion&&motion.matches)&&!document.documentElement.classList.contains('carte-doc')&&f&&f.id==='paques';}
 function clearVisit(){window.clearTimeout(next);window.clearTimeout(end);next=end=0;if(burrows)burrows.remove();burrows=null;}
 function plan(first){if(allowed()&&!next&&!burrows)next=window.setTimeout(visit,first?rand(5000,8000):rand(23000,38000));}
 function img(file){var image=document.createElement('img');image.src='assets/paques/'+file+'.svg?v=1';image.alt='';image.draggable=false;return image;}
 function visit(){
  next=0;if(!allowed())return;
  var count=Math.random()<.4?2:1,duration=rand(8,11),episode=count*duration+(count-1)*.8+1;
  burrows=document.createElement('div');burrows.className='easter-burrows';burrows.setAttribute('aria-hidden','true');burrows.style.setProperty('--episode',episode+'s');
  var track=document.createElement('div');track.className='easter-track';
  track.style.top=Math.max(12,Math.min(window.innerHeight-120,window.innerHeight*rand(.32,.66)))+'px';
  var compact=window.innerWidth<600,width=Math.max(80,window.innerWidth-(compact?36:64));
  ['left','right'].forEach(function(side){var hole=img('terrier');hole.className='easter-hole is-'+side;track.appendChild(hole);});
  lastDirection=!lastDirection;
  for(var i=0;i<count;i++){
   var right=i? !lastDirection:lastDirection,rabbit=document.createElement('div');rabbit.className='easter-rabbit';
   rabbit.style.cssText='--cross:'+duration+'s;--start:'+(i*(duration+.8)+.4)+'s;--from:'+(right?-85:width)+'px;--to:'+(right?width:-85)+'px;--inside-from:'+(right?8:width-85)+'px;--inside-to:'+(right?width-85:8)+'px;--face:'+(right?1:-1)+';';
   rabbit.appendChild(img('lapin'));track.appendChild(rabbit);
  }
  burrows.appendChild(track);document.body.appendChild(burrows);
  end=window.setTimeout(function(){if(burrows)burrows.remove();burrows=null;end=0;plan(false);},episode*1000);
 }
 function reconcile(){
  if(!allowed()){clearVisit();if(layer)layer.remove();layer=null;return;}if(layer)return;
  layer=document.createElement('div');layer.id='easter-decor';layer.setAttribute('aria-hidden','true');
  var compact=window.innerWidth<600,flowers=compact?15:25,eggs=compact?4:6;
  for(var i=0;i<flowers+eggs;i++){
   var egg=i>=flowers,p=document.createElement('span'),duration=rand(18,29);p.className='easter-particle';
   p.style.cssText='left:'+rand(-12,94)+'%;width:'+(egg?rand(19,29):rand(15,26))+'px;--duration:'+duration+'s;--delay:'+(-rand(0,duration))+'s;--turn:'+rand(4,7)+'s;';
   var image=img(egg?'oeuf':'fleur');if(egg)image.style.filter='hue-rotate('+[0,65,295][i%3]+'deg) saturate(.7)';p.appendChild(image);layer.appendChild(p);
  }
  document.body.appendChild(layer);plan(true);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reconcile,{once:true});else reconcile();
 document.addEventListener('visibilitychange',reconcile);
 window.addEventListener('pagehide',function(){leaving=true;reconcile();});window.addEventListener('pageshow',function(){leaving=false;reconcile();});window.addEventListener('popstate',reconcile);
 window.addEventListener('resize',function(){clearVisit();if(layer)layer.remove();layer=null;reconcile();},{passive:true});
 if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
 window.setInterval(reconcile,60000);
})();
