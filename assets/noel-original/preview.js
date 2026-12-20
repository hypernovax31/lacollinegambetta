/* Création indépendante : cadeaux balistiques, sans dépendance externe. */
(function(){
 'use strict';
 var button=document.getElementById('sleigh'),layer=document.getElementById('gifts'),notice=document.getElementById('notice');
 var reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),active=new Set(),total=0;
 function giftSVG(color){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 46"><path d="M4 16H36V43Q20 47 4 43Z" fill="'+color+'"/><path d="M3 13H37V21H3Z" fill="'+color+'" stroke="#fff1cd" stroke-width="1"/><path d="M17 14H23V45H17Z" fill="#f5d79d"/><path d="M20 14Q2 13 7 4Q13-1 20 14Q25-2 33 5Q38 14 20 14" fill="none" stroke="#f5d79d" stroke-width="3"/><path d="M7 24V39" stroke="#fff" opacity=".18" stroke-width="2"/></svg>';}
 function clear(){active.forEach(function(a){a.cancel();});active.clear();layer.replaceChildren();}
 button.addEventListener('click',function(){
  var rect=button.querySelector('img').getBoundingClientRect(),x=rect.left+rect.width*.17,y=rect.top+rect.height*.49;
  total++;notice.textContent='Distribution de cadeaux · '+total;
  // Cap strict pour les clics répétés ; aucun événement global capturé.
  if(reduced.matches){notice.textContent='Cadeaux distribués ! · '+total;return;}
  for(var i=0;i<5;i++){
   if(active.size>=50)break;
   var gift=document.createElement('div');gift.className='gift';gift.innerHTML=giftSVG(['#b93c53','#276d67','#596ba5','#b0793e','#8b5790'][i]);layer.appendChild(gift);
   var vx=(Math.random()-.5)*310,vy=-230-Math.random()*170,spin=(Math.random()-.5)*900,duration=1.8+Math.random()*.6,frames=[];
   for(var j=0;j<=40;j++){var t=duration*j/40;frames.push({offset:j/40,transform:'translate('+(x+vx*t)+'px,'+(y+vy*t+420*t*t)+'px) rotate('+(spin*t)+'deg)',opacity:j<32?1:(40-j)/8});}
   var animation=gift.animate(frames,{duration:duration*1000,easing:'linear',fill:'forwards'});active.add(animation);
   (function(a,node){a.onfinish=function(){active.delete(a);node.remove();};})(animation,gift);
  }
 });
 document.addEventListener('visibilitychange',function(){if(document.hidden)clear();});window.addEventListener('pagehide',clear);
 reduced.addEventListener('change',function(){if(reduced.matches)clear();});
})();
