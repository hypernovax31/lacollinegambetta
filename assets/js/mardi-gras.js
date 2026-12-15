/* Proposition autonome : retirer ces inclusions suffit à enlever le décor. */
(function(){
  'use strict';
  if(window.__lcgMardiGras)return;
  window.__lcgMardiGras=true;
  var layer=null,leaving=false;
  var motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  function rand(a,b){return a+Math.random()*(b-a);}
  function remove(){if(layer)layer.remove();layer=null;}
  function reconcile(){
    var F=window.FeteMedaillon,f=F&&F.choisir(location.search,F.aujourdhui());
    if(leaving||document.hidden||(motion&&motion.matches)||document.documentElement.classList.contains('carte-doc')||!f||f.id!=='mardi-gras'){remove();return;}
    if(layer)return;
    var compact=window.innerWidth<600,ribbons=compact?16:28,masks=compact?3:5;
    layer=document.createElement('div');layer.id='mardi-gras-decor';layer.setAttribute('aria-hidden','true');
    for(var i=0;i<ribbons+masks;i++){
      var mask=i>=ribbons,index=mask?i-ribbons:i;
      var el=document.createElement('span');el.className='mg-particle '+(mask?'mg-mask':'mg-ribbon');
      var duration=mask?rand(24,34):rand(16,26);
      el.style.cssText='left:'+((index+.2+Math.random()*.6)/(mask?masks:ribbons)*100).toFixed(2)+'%;width:'+(mask?rand(compact?40:55,compact?57:85):rand(10,20)).toFixed(2)+'px;--duration:'+duration.toFixed(2)+'s;--delay:'+(-rand(0,duration)).toFixed(2)+'s;--drift:'+rand(-65,65).toFixed(1)+'px;--sway:'+rand(3.5,6).toFixed(2)+'s;--opacity:'+rand(.65,.9).toFixed(2)+';';
      var image=document.createElement('img');
      image.src='assets/mardi-gras/'+(mask?'masque':'serpentin')+'.svg?v=1';
      image.alt='';image.draggable=false;
      // Or, rubis, émeraude et violet : variations de satin, pas de confettis.
      image.style.filter='hue-rotate('+[0,285,100,220][index%4]+'deg)';
      el.appendChild(image);layer.appendChild(el);
    }
    document.body.appendChild(layer);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reconcile,{once:true});else reconcile();
  document.addEventListener('visibilitychange',reconcile);
  window.addEventListener('pagehide',function(){leaving=true;remove();});
  window.addEventListener('pageshow',function(){leaving=false;reconcile();});
  window.addEventListener('popstate',reconcile);
  var compact=window.innerWidth<600;
  window.addEventListener('resize',function(){var next=window.innerWidth<600;if(next!==compact){compact=next;remove();reconcile();}},{passive:true});
  if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
  window.setInterval(reconcile,60000);
})();
