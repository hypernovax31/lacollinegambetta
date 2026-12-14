/* Passages décoratifs courts ; calendrier partagé avec les autres fêtes. */
(function () {
  'use strict';
  if (window.__lcgChandeleur) return;
  window.__lcgChandeleur = true;
  var image = null, nextTimer = 0, endTimer = 0, leaving = false;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function allowed() {
    var F = window.FeteMedaillon;
    var selected = F && F.choisir(location.search, F.aujourdhui());
    return !leaving && !document.hidden && !(motion && motion.matches) &&
      !document.documentElement.classList.contains('carte-doc') && selected && selected.id === 'chandeleur';
  }
  function removeImage() {
    if (image) image.remove();
    image = null;
    window.clearTimeout(endTimer); endTimer = 0;
  }
  function stop() {
    removeImage();
    window.clearTimeout(nextTimer); nextTimer = 0;
  }
  function schedule(first) {
    if (!allowed() || nextTimer || image) return;
    // Premier passage après 2–5 s, puis pauses aléatoires de 12–28 s.
    nextTimer = window.setTimeout(show, first ? 2000 + Math.random()*3000 : 12000 + Math.random()*16000);
  }
  function show() {
    nextTimer = 0;
    if (!allowed()) return;
    image = document.createElement('div');
    image.id = 'chandeleur-animation';
    image.className = Math.random() < 0.5 ? 'from-left' : 'from-right';
    image.style.top = (18 + Math.random()*44).toFixed(2) + 'vh';
    image.setAttribute('aria-hidden', 'true');
    var drawing = document.createElement('img');
    drawing.src = 'assets/chandeleur/crepe.svg?v=2';
    drawing.alt = ''; drawing.draggable = false;
    drawing.width = 280; drawing.height = 220;
    image.appendChild(drawing);
    document.body.appendChild(image);
    endTimer = window.setTimeout(function () {
      removeImage();
      schedule(false);
    }, 4800);
  }
  function reconcile() {
    if (!allowed()) stop(); else schedule(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reconcile, {once:true});
  else reconcile();
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('pagehide', function () { leaving = true; stop(); });
  window.addEventListener('pageshow', function () { leaving = false; reconcile(); });
  window.addEventListener('popstate', reconcile);
  if (motion) {
    if (motion.addEventListener) motion.addEventListener('change', reconcile);
    else if (motion.addListener) motion.addListener(reconcile);
  }
  window.setInterval(reconcile, 60000);
})();
