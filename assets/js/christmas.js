/* Noël : neige et traîneau partagés entre les cinq pages. Aucun texte utilisateur. */
(function () {
  'use strict';
  if (window.__xmas) return;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var connection = navigator.connection;
  var battery = null, running = null, printing = false, leaving = false, resizeTimer = 0;
  var api = { active:false, fly:function(options){ if(running) running.fly(options); },
    flakeCount:function(){ return running ? running.count() : 0; },
    bells:function(){ return {enabled:false,state:'none'}; },
    pause:function(){ if(running) running.pause(); }, resume:function(){ reconcile(); } };
  window.__xmas = api;
  function selected() {
    if (document.documentElement.classList.contains('carte-doc') || (motion && motion.matches) || printing) return false;
    var F = window.FeteMedaillon;
    if (!F) return false;
    var holiday = F.choisir(location.search, F.aujourdhui());
    return !!holiday && holiday.id === 'noel';
  }
  function powerSaving() {
    return !!(connection && connection.saveData) || !!(battery && !battery.charging && battery.level <= 0.22);
  }
  // Décoration statique : aucune mesure ni reconstruction au défilement.
  var capObserver=null,capFrame=0;
  var capSelector='.panel__title, button, [role="button"], a.btn, a.button, a.bouton, a.contact-link, a.footer-link, a.footer-download, a.google-reviews-all, a.control-btn, a.nav-btn, a[class*="-btn"], a[class*="-button"]';
  function refreshCaps(){
    capFrame=0;
    document.querySelectorAll(capSelector).forEach(function(control){
      // Les commandes photo sont à l’intérieur d’une carte rembourrée :
      // ancrer la neige sur son encadrement, pas 12px plus bas sur le bouton.
      var button=control.matches('.food-card__toggle,.hh-line__toggle,.price-line__toggle,.beer-row__toggle')
        ? control.parentElement : control;
      if(button.id==='xmas-sleigh' || button.closest('#xmas-gifts') || button.namespaceURI==='http://www.w3.org/2000/svg')return;
      if(button.querySelector(':scope > .xmas-button-snow'))return;
      if(getComputedStyle(button).position==='static')button.classList.add('xmas-snow-anchor');
      button.classList.add('xmas-snow-button');
      var cap=document.createElement('span');cap.className='xmas-button-snow';cap.setAttribute('aria-hidden','true');
      // Motif stable : aucune variation aléatoire pendant les interactions.
      var name=button.id||button.className,hash=0;
      for(var i=0;i<name.length;i++)hash=(hash+name.charCodeAt(i))%3;
      cap.style.backgroundImage='url("assets/noel-original/bouton-neige-'+hash+'.svg?v=2")';
      button.appendChild(cap);
    });
  }
  function reconcileCaps(){
    var F=window.FeteMedaillon,holiday=F&&F.choisir(location.search,F.aujourdhui());
    var active=holiday&&holiday.id==='noel'&&!printing&&!document.documentElement.classList.contains('carte-doc');
    if(active){
      if(capObserver)return;
      refreshCaps();
      capObserver=new MutationObserver(function(records){
        if(records.every(function(r){if(r.target.nodeType===1&&r.target.closest('#xmas-gifts'))return true;return [...r.addedNodes,...r.removedNodes].every(function(n){return n.nodeType===1&&n.classList.contains('xmas-button-snow');});}))return;
        if(!capFrame)capFrame=requestAnimationFrame(refreshCaps);
      });
      capObserver.observe(document.body,{childList:true,subtree:true});
    }else{
      if(capObserver)capObserver.disconnect();capObserver=null;
      if(capFrame)cancelAnimationFrame(capFrame);capFrame=0;
      document.querySelectorAll('.xmas-button-snow').forEach(function(n){n.remove();});
      document.querySelectorAll('.xmas-snow-button,.xmas-snow-anchor').forEach(function(n){n.classList.remove('xmas-snow-button','xmas-snow-anchor');});
    }
  }
  function reconcile() {
    reconcileCaps();
    api.active = selected();
    if (!api.active) {
      if (running) running.destroy();
      running = null;
      return;
    }
    if (!running) running = start();
    if (running) {
      if (document.hidden || leaving) running.pause(); else running.resume();
    }
  }
  function start() {
    var snow = document.createElement('canvas');
    snow.id = 'xmas-snow'; snow.setAttribute('aria-hidden', 'true');
    var sleigh = document.createElement('button');
    sleigh.id = 'xmas-sleigh'; sleigh.type='button'; sleigh.setAttribute('aria-label', '🎅 🎁');
    sleigh.innerHTML = '<img src="assets/noel-original/traineau.svg?v=4" alt="" draggable="false" decoding="async" width="900" height="330">';
    var ctx;
    try { ctx = snow.getContext('2d', { alpha:true }); } catch (e) {}
    if (!ctx) return null;
    document.body.appendChild(snow); document.body.appendChild(sleigh);
    var lowPower = powerSaving();
    var hidden = document.hidden;
    var sleighTimer = 0;
    var rafId = 0, lastTime = 0;
    var flakes = [], W = 0, H = 0, dpr = 1, flakeSerial = 0;
    var sleighState = null;
    var giftLayer=document.createElement('div'),giftAnimations=new Set();
    giftLayer.id='xmas-gifts';giftLayer.setAttribute('aria-hidden','true');document.body.appendChild(giftLayer);
 function giftSVG(color){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 46"><path d="M4 16H36V43Q20 47 4 43Z" fill="'+color+'"/><path d="M3 13H37V21H3Z" fill="'+color+'" stroke="#fff1cd" stroke-width="1"/><path d="M17 14H23V45H17Z" fill="#f5d79d"/><path d="M20 14Q2 13 7 4Q13-1 20 14Q25-2 33 5Q38 14 20 14" fill="none" stroke="#f5d79d" stroke-width="3"/><path d="M7 24V39" stroke="#fff" opacity=".18" stroke-width="2"/></svg>';}

    function clearGifts(){
      giftAnimations.forEach(function(a){a.cancel();});giftAnimations.clear();
      while(giftLayer.firstChild)giftLayer.removeChild(giftLayer.firstChild);
    }
    function scatterGifts(){
      if(hidden || !sleighState || (motion && motion.matches))return;
      var art=sleigh.querySelector('img'),rect=art.getBoundingClientRect();
      var x=rect.left+rect.width*(sleighState.ltr ? .17 : .83),y=rect.top+rect.height*.49;
      for(var i=0;i<5;i++){
        if(giftAnimations.size>=50)break;
        var gift=document.createElement('div');gift.className='xmas-gift';
        gift.innerHTML=giftSVG(['#b93c53','#276d67','#596ba5','#b0793e','#8b5790'][i]);giftLayer.appendChild(gift);
        if(typeof gift.animate!=='function'){gift.remove();continue;}
        var vx=rand(-155,155),vy=rand(-400,-230),spin=rand(-450,450),duration=rand(1.8,2.4),frames=[];
        for(var j=0;j<=40;j++){
          var t=duration*j/40;
          frames.push({offset:j/40,transform:'translate('+(x+vx*t)+'px,'+(y+vy*t+420*t*t)+'px) rotate('+(spin*t)+'deg)',opacity:j<32?1:(40-j)/8});
        }
        var animation=gift.animate(frames,{duration:duration*1000,easing:'linear',fill:'forwards'});giftAnimations.add(animation);
        (function(a,node){a.onfinish=function(){giftAnimations.delete(a);node.remove();};})(animation,gift);
      }
    }
    sleigh.addEventListener('click',scatterGifts);


    function rand(min,max){ return min + Math.random()*(max-min); }
    function flakeLimit(){ return lowPower ? 18 : Math.max(28, Math.min(55, Math.round(W*H/18000))); }
    function newFlake(anywhere){
      // Un tiers de flocons étoilés, deux tiers de points : mélange garanti,
      // y compris sur mobile et en économie de données.
      var star = flakeSerial++ % 3 === 0;
      var r = star ? rand(4.5, 9) : rand(1.1, 3.2);
      return {
        x: Math.random()*W,
        y: anywhere ? Math.random()*H : rand(-20,-2),
        r: r,
        star: star,
        o: rand(0.45, 0.92),
        v: rand(20, 48) * (0.6 + Math.min(r, 3.2)/3.2),
        sway: rand(10, 32),
        phase: Math.random()*Math.PI*2,
        freq: rand(0.4, 1.1),
        rot: Math.random()*Math.PI*2,
        rotSpeed: rand(-0.8,0.8)
      };
    }
    function resizeSnow(){
      dpr = Math.min(window.devicePixelRatio||1, lowPower ? 1.2 : 1.8);
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      snow.width = Math.round(W*dpr);
      snow.height = Math.round(H*dpr);
      snow.style.width = W+'px';
      snow.style.height = H+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var wanted = flakeLimit();
      while(flakes.length < wanted) flakes.push(newFlake(true));
      flakes.length = wanted;
    }

    function finishSleigh(){
      if(!sleighState) return;
      sleigh.classList.remove('on','flip','ltr','rtl');
      sleigh.style.opacity = '';
      sleigh.style.transform = '';
      sleighState = null;
      scheduleSleigh(rand(35000, 70000));
    }

    // Easing fluide pour traîneau
    function easeInOutCubic(t){ return t<0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; }
    function easeOutSine(t){ return Math.sin((t*Math.PI)/2); }

    function renderSleigh(now, dt){
      if(!sleighState) return;
      var s = sleighState;
      var elapsed = now - s.start;
      var progress = Math.min(1, elapsed / s.duration);
      // Easing très fluide, plus lent au début/fin
      var eased = easeInOutCubic(progress);
      var x = s.ltr ? s.x0 + (s.x1 - s.x0)*eased : s.x1 - (s.x1 - s.x0)*eased;
      var arc = -Math.sin(progress*Math.PI) * H * 0.055;
      var wave1 = Math.sin(progress*Math.PI*2*s.waves + s.waveOffset) * s.amplitude;
      var wave2 = Math.sin(progress*Math.PI*4.3 + s.waveOffset*1.3) * s.amplitude*0.28;
      var y = s.top + arc + wave1 + wave2;
      var prevY = s.prevY != null ? s.prevY : y;
      var vy = y - prevY;
      var pitch = Math.max(-10, Math.min(10, vy*1.4));
      s.prevY = y;
      var fade;
      if(progress < 0.14) fade = easeOutSine(progress/0.14);
      else if(progress > 0.86) fade = easeOutSine((1-progress)/0.14);
      else fade = 1;
      var scale = 0.9 + Math.sin(progress*Math.PI)*0.14;
      // IMPORTANT: pas de scaleX ici, le flip est géré uniquement par CSS sur l'img
      // pour éviter marche arrière (double flip)
      var transform = 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+pitch.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
      sleigh.style.transform = transform;
      sleigh.style.opacity = fade.toFixed(3);
      if(progress >= 1) finishSleigh();
    }

    function render(now){
      rafId = 0;
      if(hidden) return;
      if(!lastTime) lastTime = now;
      var dt = Math.min(32, now - lastTime) / 16.666; // normalisé à 60fps
      lastTime = now;

      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = '#fff';
      for(var i=0;i<flakes.length;i++){
        var f = flakes[i];
        f.phase += f.freq * 0.016 * dt;
        f.rot += f.rotSpeed * 0.02 * dt;
        f.y += f.v * 0.016 * dt;
        f.x += Math.cos(f.phase) * f.sway * 0.016 * dt;
        if(f.y > H+10){ flakes[i]=newFlake(false); continue; }
        if(f.x > W+10) f.x = -10;
        if(f.x < -10) f.x = W+10;
        ctx.globalAlpha = f.o;
        // Six branches fines et arrondies, comme la référence, sans fond.
        if(f.star){
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.beginPath();
          for(var branch=0;branch<3;branch++){
            var angle=branch*Math.PI/3;
            var dx=Math.cos(angle)*f.r, dy=Math.sin(angle)*f.r;
            ctx.moveTo(-dx,-dy); ctx.lineTo(dx,dy);
          }
          ctx.lineWidth = Math.max(0.85, f.r*0.16);
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      renderSleigh(now, dt);

      rafId = requestAnimationFrame(render);
    }

    function scheduleRender(){
      if(!hidden && !rafId){
        lastTime = 0;
        rafId = requestAnimationFrame(render);
      }
    }

    function scheduleSleigh(delay){
      clearTimeout(sleighTimer); sleighTimer=0;
      if(hidden) return;
      sleighTimer = setTimeout(function(){ sleighTimer=0; fly(); }, delay==null ? rand(35000,70000) : delay);
    }

    function fly(options){
      if(sleighState || hidden) return;
      options = options||{};
      var width = options.width || Math.round(Math.max(260, Math.min(460, W*0.32)));
      var ltr = options.dir ? options.dir==='ltr' : Math.random()<0.5;
      sleighState = {
        ltr: ltr,
        x0: -width - 110,
        x1: W + 110,
        top: options.top==null ? Math.round(H*rand(0.08,0.36)) : options.top,
        duration: options.duration || rand(14000, 19000),
        amplitude: rand(8, 18),
        waves: rand(1.0, 1.6),
        waveOffset: Math.random()*Math.PI*2,
        start: performance.now(),
        prevY: null
      };
      sleigh.style.width = width+'px';
      sleigh.style.willChange = 'transform, opacity';
      sleigh.classList.remove('flip','ltr','rtl');
      sleigh.classList.add('on', ltr ? 'ltr' : 'rtl');
      if(!ltr) sleigh.classList.add('flip');
      scheduleRender();
    }

    function pause(){
      hidden = true;
      clearGifts();
      if(rafId){ cancelAnimationFrame(rafId); rafId=0; }
      clearTimeout(sleighTimer); sleighTimer=0;
      if(sleighState && sleighState.pausedAt == null) sleighState.pausedAt = performance.now();
    }
    function resume(){
      hidden = false;
      if(sleighState && sleighState.pausedAt != null){
        sleighState.start += performance.now() - sleighState.pausedAt;
        delete sleighState.pausedAt;
        sleighState.prevY = null;
      }
      lastTime = 0;
      if(!sleighState && !sleighTimer) scheduleSleigh(rand(12000,25000));
      scheduleRender();
    }
    resizeSnow();
    snow.classList.add('on');
    scheduleRender();
    scheduleSleigh(8000);
    return { fly:fly, pause:pause, resume:resume, count:function(){return flakes.length;},
      resize:resizeSnow, power:function(){lowPower=powerSaving(); resizeSnow();},
      destroy:function(){ pause(); sleigh.removeEventListener('click',scatterGifts); snow.remove(); sleigh.remove(); giftLayer.remove(); } };
  }
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('pageshow', function(){ leaving=false; api.resume(); });
  window.addEventListener('pagehide', function(){ leaving=true; api.pause(); clearTimeout(resizeTimer); });
  window.addEventListener('focus', reconcile);
  window.addEventListener('beforeprint', function(){printing=true; reconcile();});
  window.addEventListener('afterprint', function(){printing=false; reconcile();});
  window.addEventListener('resize', function(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(function(){if(running) running.resize();},180);
  }, {passive:true});
  if(motion) {
    if(motion.addEventListener) motion.addEventListener('change',reconcile);
    else if(motion.addListener) motion.addListener(reconcile);
  }
  function updatePower(){if(running) running.power();}
  if(connection && connection.addEventListener) connection.addEventListener('change',updatePower);
  if(navigator.getBattery) navigator.getBattery().then(function(b){
    battery=b;
    b.addEventListener('chargingchange',updatePower);
    b.addEventListener('levelchange',updatePower);
    updatePower();
  }).catch(function(){});
  // Aucun rechargement : ne jamais effacer un formulaire de réservation en cours.
  window.setInterval(reconcile,30*60*1000);
  reconcile();
})();
