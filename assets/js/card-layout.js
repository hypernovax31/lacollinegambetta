/* Une hauteur naturelle maximale par rubrique, sans compter la photo dépliée. */
(function () {
  'use strict';
  if (document.documentElement.classList.contains('carte-doc')) return;
  var pending = false;
  function sync() {
    pending = false;
    document.querySelectorAll('#boissons .price-list, #cocktails .hh-list').forEach(function (list) {
      var cards = Array.from(list.querySelectorAll('.price-line, .hh-line'));
      if (!cards.some(function (card) { return card.getBoundingClientRect().width; })) return;
      cards.forEach(function (card) { card.style.minHeight = ''; });
      var toggles = Array.from(list.querySelectorAll('.price-line__toggle, .hh-line__toggle'));
      toggles.forEach(function (toggle) { toggle.style.removeProperty('--lcg-rubric-height'); });
      var height = Math.ceil(Math.max(0, ...toggles.map(function (toggle) { return toggle.getBoundingClientRect().height; })));
      toggles.forEach(function (toggle) { toggle.style.setProperty('--lcg-rubric-height', height + 'px'); });
      var cardHeight = Math.ceil(Math.max(0, ...cards.map(function (card) {
        var drawer = card.querySelector('.price-line__drawer, .hh-line__drawer');
        return card.getBoundingClientRect().height - (drawer ? drawer.getBoundingClientRect().height : 0);
      })));
      cards.forEach(function (card) { card.style.minHeight = cardHeight + 'px'; });
    });
  }
  function schedule() {
    if (!pending) { pending = true; setTimeout(sync, 0); }
  }
  window.LCGSyncCardLayout = schedule;
  window.addEventListener('resize', schedule);
  window.addEventListener('lcg-lang-changed', schedule);
  // Navigation, initialisation des dépliants et traduction : pas de polling.
  new MutationObserver(function (records) {
    if (records.some(function (r) {
      return r.attributeName !== 'style' || !r.target.matches('.price-line, .hh-line, .price-line__toggle, .hh-line__toggle');
    })) schedule();
  }).observe(document.body, {
    subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','hidden','style']
  });
  if (document.fonts) document.fonts.ready.then(schedule);
  schedule();
})();
