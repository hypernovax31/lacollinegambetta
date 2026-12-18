/* Pétales SVG continus ; Cupidon ne tire que vers un médaillon réellement visible. */
(function () {
  'use strict';
  if (window.__lcgValentine) return;
  window.__lcgValentine = true;
  var layer=null, actors=null, timers=[], animations=[], leaving=false;
  var motion=window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function rand(a,b){return a+Math.random()*(b-a);}
  function later(fn,ms){var id=window.setTimeout(function(){timers=timers.filter(function(t){return t!==id;});fn();},ms);timers.push(id);}
  function clearActors(){
    timers.forEach(function(id){window.clearTimeout(id);});timers=[];
    animations.forEach(function(a){a.cancel();});animations=[];
    if(actors)actors.remove();actors=null;
  }
  function allowed(){
    var F=window.FeteMedaillon, f=F&&F.choisir(location.search,F.aujourdhui());
    return !leaving&&!document.hidden&&!(motion&&motion.matches)&&!document.documentElement.classList.contains('carte-doc')&&f&&f.id==='saint-valentin';
  }
  function target(){
    var logo=document.getElementById('medallion-web');
    if(!logo||!logo.getClientRects().length)return null;
    var r=logo.getBoundingClientRect();
    if(r.width<30||r.top<15||r.bottom>window.innerHeight-10||r.left<0||r.right>window.innerWidth)return null;
    return {x:r.left+r.width*.5,y:r.top+r.height*.47,size:r.width};
  }
  function plan(first){if(allowed())later(visit,first?rand(7000,11000):rand(28000,45000));}
  function image(src,cls){var el=document.createElement('img');el.src=src;el.className=cls;el.alt='';el.draggable=false;return el;}
  function visit(){
    if(!allowed())return;
    var t=target();
    if(!t){plan(false);return;}
    actors=document.createElement('div');actors.className='valentine-actors';actors.setAttribute('aria-hidden','true');
    var width=Math.min(200,window.innerWidth*.35),height=width*240/280;
    var leftSide=t.x>=window.innerWidth/2;
    var x=leftSide?Math.max(4,t.x-t.size*.5-width*.82):Math.min(window.innerWidth-width-4,t.x+t.size*.5-width*.18);
    var y=Math.max(12,Math.min(window.innerHeight-height-12,t.y-height*.5));
    var cupid=image('assets/saint-valentin/cupidon.svg?v=1','valentine-cupid');
    cupid.style.cssText='left:'+x+'px;top:'+y+'px;width:'+width+'px;';
    if(!leftSide)cupid.classList.add('is-mirrored');
    actors.appendChild(cupid);document.body.appendChild(actors);
    later(function(){
      var fresh=target();
      if(!allowed()||!fresh){clearActors();plan(false);return;}
      var startX=x+width*(leftSide?.82:.18),startY=y+height*.5;
      var dx=fresh.x-startX,dy=fresh.y-startY,length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
      var angle=Math.atan2(dy,dx)*180/Math.PI,arrowWidth=Math.min(80,length*.65);
      var arrow=image('assets/saint-valentin/fleche.svg?v=1','valentine-arrow');
      arrow.style.width=arrowWidth+'px';arrow.style.marginTop=(-arrowWidth*.1)+'px';actors.appendChild(arrow);
      function pose(px,py){return 'translate('+px+'px,'+py+'px) rotate('+angle+'deg)';}
      var endX=fresh.x-arrowWidth*.975*ux,endY=fresh.y-arrowWidth*.975*uy;
      var from=pose(startX-arrowWidth*.975*ux,startY-arrowWidth*.975*uy),to=pose(endX,endY);
      if(!arrow.animate){clearActors();plan(false);return;}
      animations.push(arrow.animate([{transform:from,opacity:1},{transform:to,opacity:1}],{duration:850,easing:'cubic-bezier(.2,.45,.45,1)',fill:'forwards'}));
      later(function(){
        if(!actors)return;
        var impact=document.createElement('span');impact.className='valentine-impact';
        impact.style.left=fresh.x+'px';impact.style.top=fresh.y+'px';
        impact.innerHTML='<svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M30 49C24 43 8 33 8 21C8 7 24 7 30 18C36 7 52 7 52 21C52 33 36 43 30 49Z" stroke="#ffe1b5" stroke-width="1.2"/></svg>';
        actors.appendChild(impact);arrow.classList.add('is-landed');
      },850);
    },1450);
    later(function(){clearActors();plan(false);},4600);
  }
  function reconcile(){
    if(!allowed()){clearActors();if(layer)layer.remove();layer=null;return;}
    if(layer)return;
    layer=document.createElement('div');layer.id='valentine-petals';layer.setAttribute('aria-hidden','true');
    var count=window.innerWidth<600?22:38;
    for(var i=0;i<count;i++){
      var petal=document.createElement('span');petal.className='valentine-petal';
      var duration=rand(13,22);
      petal.style.cssText='left:'+rand(0,100)+'%;width:'+rand(13,27)+'px;--fall:'+duration+'s;--delay:'+(-rand(0,duration))+'s;--drift:'+rand(-85,85)+'px;--turn:'+rand(120,480)+'deg;--tumble:'+rand(3.5,6)+'s;';
      var img=image('assets/saint-valentin/petale.svg?v=1','');
      img.style.filter='hue-rotate('+rand(-9,9)+'deg) brightness('+rand(.85,1.2)+')';
      petal.appendChild(img);layer.appendChild(petal);
    }
    document.body.appendChild(layer);plan(true);
  }
  function reposition(){if(!layer)return;clearActors();plan(false);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reconcile,{once:true});else reconcile();
  document.addEventListener('visibilitychange',reconcile);
  window.addEventListener('pagehide',function(){leaving=true;reconcile();});
  window.addEventListener('pageshow',function(){leaving=false;reconcile();});
  window.addEventListener('popstate',function(){reconcile();reposition();});
  window.addEventListener('resize',reposition,{passive:true});
  window.addEventListener('scroll',reposition,{passive:true});
  if(motion){if(motion.addEventListener)motion.addEventListener('change',reconcile);else if(motion.addListener)motion.addListener(reconcile);}
  window.setInterval(reconcile,60000);
})();
