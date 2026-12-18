/* Décor SVG de Pâques : œufs, fleurs et lapins entre deux terriers. */
(function(){
 'use strict';if(window.__lcgEaster)return;window.__lcgEaster=true;
 var layer=null,burrows=null,next=0,end=0,leaving=false,lastDirection=false,layoutWidth=window.innerWidth;
 var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 function rand(a,b){return a+Math.random()*(b-a);}
 function allowed(){var F=window.FeteMedaillon,f=F&&F.choisir(location.search,F.aujourdhui());return !leaving&&!document.hidden&&!(motion&&motion.matches)&&!document.documentElement.classList.contains('carte-doc')&&f&&f.id==='paques';}
 function clearVisit(){window.clearTimeout(next);window.clearTimeout(end);next=end=0;if(burrows)burrows.remove();burrows=null;}
 function plan(first){if(allowed()&&!next&&!burrows)next=window.setTimeout(visit,first?rand(5000,8000):rand(23000,38000));}
 function img(file){var image=document.createElement('img');image.src='assets/paques/'+file+'.svg?v=1';image.alt='';image.draggable=false;return image;}
 function visit(){
  next=0;if(!allowed())return;
  // Une seule course, plus vive ; les mêmes centres servent aux trous et au trajet.
  var duration=rand(3.8,4.6),episode=duration+.9;
  burrows=document.createElement('div');burrows.className='easter-burrows';burrows.setAttribute('aria-hidden','true');burrows.style.setProperty('--episode',episode+'s');
  var track=document.createElement('div');track.className='easter-track';
  track.style.top=Math.max(12,Math.min(window.innerHeight-160,window.innerHeight*rand(.32,.63)))+'px';
  var width=Math.max(160,window.innerWidth-32),ground=108;
  var left=38,right=width-38,rabbitWidth=window.innerWidth<600?76:96,rabbitHeight=rabbitWidth*.75;
  lastDirection=!lastDirection;
  var departure=lastDirection?left:right,arrival=lastDirection?right:left;
  track.style.setProperty('--depart',departure+'px');track.style.setProperty('--arrive',arrival+'px');
  track.style.setProperty('--surface',(ground-rabbitHeight+3)+'px');track.style.setProperty('--underground',(ground+15)+'px');
  track.style.setProperty('--cross',duration+'s');
  // Le masque cache le corps sous le sol ; seules les ouvertures elliptiques le laissent passer.
  function hole(x){return '<image href="assets/paques/terrier.svg?v=1" x="'+(x-35)+'" y="88" width="70" height="29.4"/>';}
  function lip(x){return '<path d="M'+(x-29)+' 108Q'+x+' 123 '+(x+29)+' 108L'+(x+27)+' 115Q'+x+' 129 '+(x-27)+' 115Z" fill="#71563c"/><path d="M'+(x-28)+' 109Q'+x+' 123 '+(x+28)+' 109" fill="none" stroke="#ae8a61" stroke-width="1"/>';}
  track.innerHTML='<svg class="easter-scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' 150" width="'+width+'" height="150">'+
   '<defs><mask id="easter-ground-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="'+width+'" height="150"><rect width="'+width+'" height="108" fill="white"/>'+
   '<ellipse cx="'+left+'" cy="108" rx="26" ry="9" fill="white"/><ellipse cx="'+right+'" cy="108" rx="26" ry="9" fill="white"/></mask></defs>'+
   hole(left)+hole(right)+'<g mask="url(#easter-ground-mask)"><g class="easter-runner"><g class="easter-bounds"><g transform="scale('+(lastDirection?1:-1)+' 1)">'+
   '<image class="easter-articulated-rabbit" href="assets/paques/lapin.svg?v=2" x="'+(-rabbitWidth/2)+'" y="0" width="'+rabbitWidth+'" height="'+rabbitHeight+'"/></g></g></g></g>'+
   lip(left)+lip(right)+'</svg>';
  burrows.appendChild(track);document.body.appendChild(burrows);
  end=window.setTimeout(function(){if(burrows)burrows.remove();burrows=null;end=0;plan(false);},episode*1000);
 }
 function reconcile(){
  if(!allowed()){clearVisit();if(layer)layer.remove();layer=null;return;}if(layer)return;
  layer=document.createElement('div');layer.id='easter-decor';layer.setAttribute('aria-hidden','true');
  // Distance figée pendant le défilement : la barre mobile ne doit pas déplacer les particules.
  layoutWidth=window.innerWidth;
  var fallHeight=window.innerHeight;
  layer.style.setProperty('--fall-mid',(fallHeight*.4)+'px');
  layer.style.setProperty('--fall-end',(fallHeight+100)+'px');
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
 window.addEventListener('resize',function(){
  // Safari/Chrome mobiles émettent resize lorsque leurs barres se rétractent au scroll.
  // Seul un vrai changement de largeur (rotation, redimensionnement) recrée le décor.
  if(window.innerWidth===layoutWidth)return;
  layoutWidth=window.innerWidth;clearVisit();if(layer)layer.remove();layer=null;reconcile();
 },{passive:true});
 if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
 window.setInterval(reconcile,60000);
})();
