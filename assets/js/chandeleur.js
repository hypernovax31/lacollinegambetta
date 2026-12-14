/* Décor purement visuel ; calendrier commun à Noël et aux autres fêtes. */
(function () {
  'use strict';
  if (window.__lcgChandeleur) return;
  window.__lcgChandeleur = true;
  var image = null;
  function reconcile() {
    var F = window.FeteMedaillon;
    var selected = F && F.choisir(location.search, F.aujourdhui());
    var active = !document.documentElement.classList.contains('carte-doc') && selected && selected.id === 'chandeleur';
    if (!active || document.hidden) {
      // Retirer le SVG arrête aussi ses animations dans un onglet masqué.
      if (image) image.remove();
      image = null;
      return;
    }
    if (image) return;
    image = document.createElement('img');
    image.id = 'chandeleur-animation';
    image.src = 'assets/chandeleur/crepe.svg?v=1';
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.draggable = false;
    image.width = 280; image.height = 220;
    document.body.appendChild(image);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reconcile, {once:true});
  else reconcile();
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('pageshow', reconcile);
  window.addEventListener('popstate', reconcile);
  window.setInterval(reconcile, 60000);
})();
