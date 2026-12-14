/* Décor SVG plein écran : confettis, ballons à l’hélium, pluie d’étincelles. */
(function () {
  'use strict';
  if (window.__lcgNouvelAn) return;
  window.__lcgNouvelAn = true;
  var layer = null, leaving = false;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var colors = ['#e8bb54','#292832','#d7dce5','#c72c50','#169873','#3975d5'];
  function random(a,b) { return a + Math.random()*(b-a); }
  function particle(parent, type, index, total) {
    var el = document.createElement('span');
    el.className = 'ny-particle ' + type;
    el.style.left = random(0,100).toFixed(2)+'%';
    var duration = type === 'ny-balloon' ? random(15,21) : (type === 'ny-confetti' ? random(9,13) : random(4.5,7.8));
    el.style.setProperty('--delay',(-random(0,duration)).toFixed(2)+'s');
    el.style.setProperty('--duration',duration.toFixed(2)+'s');
    el.style.setProperty('--drift',random(-65,65).toFixed(1)+'px');
    el.style.setProperty('--spin',random(-540,540).toFixed(1)+'deg');
    var color = colors[index%6];
    if (type === 'ny-confetti') {
      var palette = ['#ffd466','#fa5a7a','#5ddbb0','#6ba8ff','#bf8af0','#f5efdf','#f2a452'];
      color = palette[index%palette.length];
      el.style.width = random(6,10).toFixed(1)+'px';
      el.innerHTML = '<svg viewBox="0 0 12 20" xmlns="http://www.w3.org/2000/svg">'+
        (index%3 ? '<path d="M2 2h8v16H2z" fill="'+color+'"/>' : '<path d="M3 1Q12 5 5 10T8 19" fill="none" stroke="'+color+'" stroke-width="3"/>')+'</svg>';
    } else if (type === 'ny-balloon') {
      // Répartition stratifiée : chacune des six couleurs traverse toute la largeur.
      el.style.left = ((index+.5)/total*100).toFixed(2)+'%';
      el.style.width = random(33,58).toFixed(1)+'px';
      var id = 'ny-balloon-'+index;
      // Latex translucide : centre lumineux et mince, bord plus dense, reflet diffus.
      var tint = ['#fff2b4','#77737e','#ffffff','#ff98ac','#8df0c9','#a6d2ff'][index%6];
      var edge = ['#80551b','#09090e','#677184','#610f2e','#064c3a','#132b62'][index%6];
      var outline = 'M35 74C22 68 7 48 7 29C7-7 63-7 63 29C63 48 48 68 35 74Z';
      el.innerHTML = '<svg viewBox="0 0 70 150" xmlns="http://www.w3.org/2000/svg"><defs>'+
        '<radialGradient id="'+id+'" cx="40%" cy="34%" r="68%">'+
        '<stop stop-color="'+tint+'" stop-opacity=".43"/>'+
        '<stop offset=".42" stop-color="'+color+'" stop-opacity=".57"/>'+
        '<stop offset=".78" stop-color="'+color+'" stop-opacity=".7"/>'+
        '<stop offset="1" stop-color="'+edge+'" stop-opacity=".85"/></radialGradient>'+
        '<radialGradient id="'+id+'-sheen"><stop stop-color="#fffdf3" stop-opacity=".42"/>'+
        '<stop offset=".55" stop-color="#fffdf3" stop-opacity=".12"/>'+
        '<stop offset="1" stop-color="#fffdf3" stop-opacity="0"/></radialGradient></defs>'+
        '<path d="M35 76C22 99 46 118 33 147" fill="none" stroke="#e4d9bd" stroke-opacity=".55" stroke-width=".7"/>'+
        '<path d="M31 77l4-7 4 7Z" fill="'+color+'" fill-opacity=".85"/>'+
        '<path d="'+outline+'" fill="url(#'+id+')" stroke="'+edge+'" stroke-opacity=".24" stroke-width=".6"/>'+
        '<ellipse cx="23" cy="22" rx="9" ry="15" transform="rotate(24 23 22)" fill="url(#'+id+'-sheen)"/>'+
        '<path d="M17 24q0-9 7-13" fill="none" stroke="#fffdf6" stroke-opacity=".23" stroke-width="1.4" stroke-linecap="round"/>'+
        '<path d="M25 61q10 9 20-1" fill="none" stroke="'+tint+'" stroke-opacity=".14" stroke-width="1.5" stroke-linecap="round"/>'+
        '<path d="M33 69l2 5 2-5" fill="none" stroke="'+edge+'" stroke-opacity=".35" stroke-width=".7"/></svg>';

    } else {
      el.style.width = random(7,16).toFixed(1)+'px';
      el.style.setProperty('--twinkle',random(.45,.95).toFixed(2)+'s');
      el.innerHTML = '<svg viewBox="0 0 20 32" xmlns="http://www.w3.org/2000/svg"><path d="M10 10V0" stroke="#e7b857" stroke-opacity=".45"/><path d="M10 12l1.5 6.5L18 20l-6.5 1.5L10 28l-1.5-6.5L2 20l6.5-1.5Z" fill="#ffe0a0"/><circle cx="10" cy="20" r="1.6" fill="#fffdf1"/></svg>';
    }
    parent.appendChild(el);
  }
  function remove() { if (layer) layer.remove(); layer = null; }
  function reconcile() {
    var F = window.FeteMedaillon;
    var selected = F && F.choisir(location.search,F.aujourdhui());
    if (leaving || document.hidden || (motion && motion.matches) || document.documentElement.classList.contains('carte-doc') || !selected || selected.id !== 'nouvel-an') { remove(); return; }
    if (layer) return;
    layer = document.createElement('div');
    layer.id = 'nouvel-an-animation'; layer.setAttribute('aria-hidden','true');
    var compact = window.innerWidth < 600;
    ['confetti','balloons','sparks'].forEach(function(phase,index) {
      var group = document.createElement('div');
      group.className = 'ny-phase ny-'+phase+'-phase';
      var count = index === 1 ? (compact ? 6 : 12) : (index === 0 ? (compact ? 24 : 42) : (compact ? 80 : 144));
      for (var i=0;i<count;i++) particle(group,['ny-confetti','ny-balloon','ny-spark'][index],i,count);
      layer.appendChild(group);
    });
    document.body.appendChild(layer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',reconcile,{once:true}); else reconcile();
  document.addEventListener('visibilitychange',reconcile);
  window.addEventListener('pagehide',function(){leaving=true;remove();});
  window.addEventListener('pageshow',function(){leaving=false;reconcile();});
  window.addEventListener('popstate',reconcile);
  if (motion) {
    if (motion.addEventListener) motion.addEventListener('change',reconcile);
    else if (motion.addListener) motion.addListener(reconcile);
  }
  window.setInterval(reconcile,60000);
})();
