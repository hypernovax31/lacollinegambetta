/* Brise de trèfles et pièces dorées uniquement. Aucun changement du logo. */
(function(){
 'use strict';
 if(window.__lcgSaintPatrick)return;window.__lcgSaintPatrick=true;
 var layer=null,leaving=false;
 var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 function rand(a,b){return a+Math.random()*(b-a);}
 function allowed(){var F=window.FeteMedaillon,f=F&&F.choisir(location.search,F.aujourdhui());return !leaving&&!document.hidden&&!(motion&&motion.matches)&&!document.documentElement.classList.contains('carte-doc')&&f&&f.id==='saint-patrick';}
 function reconcile(){
  if(!allowed()){if(layer)layer.remove();layer=null;return;}
  if(layer)return;
  layer=document.createElement('div');layer.id='stpatrick-breeze';layer.setAttribute('aria-hidden','true');
  var compact=window.innerWidth<600,clovers=compact?13:24,coins=compact?2:3;
  for(var i=0;i<clovers+coins;i++){
   var coin=i>=clovers,el=document.createElement('span'),duration=rand(18,30);
   el.className='sp-particle '+(coin?'sp-coin':'sp-clover');
   el.style.cssText='left:'+rand(-18,95).toFixed(2)+'%;width:'+(coin?rand(11,17):rand(14,27)).toFixed(1)+'px;--duration:'+duration.toFixed(2)+'s;--delay:'+(-rand(0,duration)).toFixed(2)+'s;--sway:'+rand(3.5,6).toFixed(2)+'s;--opacity:'+rand(.45,.8).toFixed(2)+';';
   var img=document.createElement('img');img.src='assets/saint-patrick/'+(coin?'piece':'trefle')+'.svg?v=1';img.alt='';img.draggable=false;el.appendChild(img);layer.appendChild(el);
  }
  document.body.appendChild(layer);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reconcile,{once:true});else reconcile();
 document.addEventListener('visibilitychange',reconcile);
 window.addEventListener('pagehide',function(){leaving=true;reconcile();});
 window.addEventListener('pageshow',function(){leaving=false;reconcile();});
 window.addEventListener('popstate',reconcile);
 window.addEventListener('resize',function(){if(layer)layer.remove();layer=null;reconcile();},{passive:true});
 if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
 window.setInterval(reconcile,60000);
})();
