/* Essai autonome : brise de trèfles et lutin de garde. Aucun changement du logo. */
(function(){
 'use strict';
 if(window.__lcgSaintPatrick)return;window.__lcgSaintPatrick=true;
 var layer=null,actor=null,next=0,end=0,leaving=false;
 var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
 function rand(a,b){return a+Math.random()*(b-a);}
 function allowed(){var F=window.FeteMedaillon,f=F&&F.choisir(location.search,F.aujourdhui());return !leaving&&!document.hidden&&!(motion&&motion.matches)&&!document.documentElement.classList.contains('carte-doc')&&f&&f.id==='saint-patrick';}
 function clearActor(){if(actor)actor.remove();actor=null;window.clearTimeout(end);end=0;window.clearTimeout(next);next=0;}
 function visibleFrame(){
  var frame=document.querySelector('#cover-section .medallion-frame');
  if(!frame||!frame.getClientRects().length)return null;
  var r=frame.getBoundingClientRect();
  return r.width>40&&r.top>=12&&r.bottom<=window.innerHeight-12?r:null;
 }
 function plan(first){if(!allowed()||next||actor)return;next=window.setTimeout(visit,first?rand(4000,7000):rand(25000,40000));}
 function visit(){
  next=0;if(!allowed())return;
  var frame=visibleFrame();if(!frame){plan(false);return;}
  var width=Math.min(174,window.innerWidth*.34),height=width*280/240;
  var left=Math.random()<.5;
  actor=document.createElement('img');actor.id='stpatrick-leprechaun';actor.alt='';actor.draggable=false;
  actor.setAttribute('aria-hidden','true');actor.src='assets/saint-patrick/lutin.svg?v=1';
  var x=left?frame.left-width*.5:frame.right-width*.5;
  x=Math.max(6,Math.min(window.innerWidth-width-6,x));
  // Le chapeau reste au-dessus du bouton Menu & Carte, au bord du médaillon.
  actor.style.cssText='left:'+x.toFixed(1)+'px;top:'+(frame.bottom-height).toFixed(1)+'px;width:'+width.toFixed(1)+'px;';
  document.body.appendChild(actor);
  end=window.setTimeout(function(){if(actor)actor.remove();actor=null;end=0;plan(false);},6000);
 }
 function reconcile(){
  if(!allowed()){clearActor();if(layer)layer.remove();layer=null;return;}
  if(layer)return;
  layer=document.createElement('div');layer.id='stpatrick-breeze';layer.setAttribute('aria-hidden','true');
  var compact=window.innerWidth<600,clovers=compact?13:24,coins=compact?2:3;
  for(var i=0;i<clovers+coins;i++){
   var coin=i>=clovers,el=document.createElement('span'),duration=rand(18,30);
   el.className='sp-particle '+(coin?'sp-coin':'sp-clover');
   el.style.cssText='left:'+rand(-18,95).toFixed(2)+'%;width:'+(coin?rand(11,17):rand(14,27)).toFixed(1)+'px;--duration:'+duration.toFixed(2)+'s;--delay:'+(-rand(0,duration)).toFixed(2)+'s;--sway:'+rand(3.5,6).toFixed(2)+'s;--opacity:'+rand(.45,.8).toFixed(2)+';';
   var img=document.createElement('img');img.src='assets/saint-patrick/'+(coin?'piece':'trefle')+'.svg?v=1';img.alt='';img.draggable=false;el.appendChild(img);layer.appendChild(el);
  }
  document.body.appendChild(layer);plan(true);
 }
 function reposition(){if(!layer)return;clearActor();plan(false);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reconcile,{once:true});else reconcile();
 document.addEventListener('visibilitychange',reconcile);
 window.addEventListener('pagehide',function(){leaving=true;reconcile();});
 window.addEventListener('pageshow',function(){leaving=false;reconcile();});
 window.addEventListener('popstate',function(){reconcile();reposition();});
 window.addEventListener('scroll',reposition,{passive:true});
 window.addEventListener('resize',function(){clearActor();if(layer)layer.remove();layer=null;reconcile();},{passive:true});
 if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
 window.setInterval(reconcile,60000);
})();
