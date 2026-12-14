/* Version de publication, calculée par GitHub Pages, jamais par l'horloge du visiteur. */
(function () {
  'use strict';
  var node = document.getElementById('site-build-version');
  if (!node) return;
  var version = node.textContent.trim();
  function render() { node.textContent = version; }
  // Le moteur i18n restaure ses nœuds initiaux : garder le code de version stable.
  window.addEventListener('lcg-lang-changed', render);
  fetch('build-version.txt', { cache: 'no-store', credentials: 'same-origin' })
    .then(function (response) {
      if (!response.ok) throw new Error('version');
      return response.text();
    })
    .then(function (text) {
      var value = text.trim();
      // En aperçu statique sans Jekyll, conserver la version initiale, pas le Liquid brut.
      if (!/^\d{10}$/.test(value)) return;
      version = value;
      render();
    })
    .catch(function () { /* Hors ligne : garder le numéro inclus dans le HTML. */ });
})();
