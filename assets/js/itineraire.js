/* ========================================================================== *
 *  Itinéraires — lien « Métro Gambetta • Ligne 3 » et adresse postale
 * -------------------------------------------------------------------------- *
 *  Deux portes d'entrée, un seul panneau de choix :
 *    [data-metro-route]  « Venir en métro »       : trajet en transports
 *    [data-nav-route]    « Venir au restaurant »   : navigation guidée
 *
 *  Au clic, on demande au visiteur dans QUELLE application ouvrir le trajet :
 *  départ = sa position (géolocalisation du navigateur), arrivée = le
 *  restaurant (ou la station Gambetta pour le métro). La position n'est demandée qu'au clic, jamais au chargement.
 *
 *  Les liens gardent un href valable (Google Maps) : sans JavaScript, ils
 *  ouvrent directement l'itinéraire.
 *
 *  Formats utilisés (documentés) :
 *    Google Maps  https://www.google.com/maps/dir/?api=1&origin=…&destination=…&travelmode=transit|driving
 *    Plans        https://maps.apple.com/?saddr=…&daddr=…&dirflg=r|d   (r = transports, d = voiture)
 *    Waze         https://waze.com/ul?ll=<lat>,<lng>&q=…&navigate=yes
 *    RATP : /itineraires/<adresse>_<code postal ville>&Gambetta_ 75020 Paris.
 *    Conversion GPS → adresse IGN uniquement après choix explicite de RATP.
 *  Sans origine, chaque application part d'elle-même de la position de
 *  l'appareil : le visiteur n'est jamais bloqué par un refus de localisation.
 * ========================================================================== */
(function () {
  'use strict';

  var PAR_DEFAUT = {
    nom: 'La Colline Gambetta',
    adresse: '4 rue Belgrand, 75020 Paris, France',
    court: '4 rue Belgrand, 75020 Paris',
    lat: 48.8647788,
    lng: 2.3993777
  };

  function estApple() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod|Macintosh/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function estMobile() {
    return /Android|iPad|iPhone|iPod/i.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  /* Le calculateur web reste utilisable sur PC/Mac. Une fiche de boutique
     n'est pas un lien profond capable de préremplir une destination. */
  function lienRatp() {
    return { web: 'https://www.ratp.fr/itineraires', detail: 'Calculateur officiel RATP' };
  }

  var positionEnCours = Promise.resolve(null);

  function demanderPosition() {
    return new Promise(function(resolve) {
      if (!navigator.geolocation) { resolve(null); return; }
      var fini = false;
      var timer = window.setTimeout(function(){ terminer(null); }, 9000);
      function terminer(value) {
        if (fini) return;
        fini = true; window.clearTimeout(timer); resolve(value);
      }
      try {
        navigator.geolocation.getCurrentPosition(function(pos) {
          var lat = Number(pos.coords.latitude), lng = Number(pos.coords.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) { terminer(null); return; }
          terminer(Math.round(lat*1e6)/1e6 + ',' + Math.round(lng*1e6)/1e6);
        }, function(){ terminer(null); }, {timeout:8000,maximumAge:60000,enableHighAccuracy:true});
      } catch(e) { terminer(null); }
    });
  }

  async function adresseRatp(position) {
    var coordinates = position.split(',');
    var controller = new AbortController();
    var timer = window.setTimeout(function(){controller.abort();},5000);
    try {
      var url = 'https://data.geopf.fr/geocodage/reverse?index=address&limit=1&lat=' +
        encodeURIComponent(coordinates[0]) + '&lon=' + encodeURIComponent(coordinates[1]);
      var response = await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if (!response.ok) throw new Error('geocoding');
      var json = await response.json();
      var p = json.features && json.features[0] && json.features[0].properties;
      if (!p || !p.name || !p.postcode || !p.city || typeof p.distance !== 'number' || !Number.isFinite(p.distance) || p.distance>500) throw new Error('address');
      // Ne pas détourner le départ vers une adresse trop éloignée du GPS.
      var depart = p.name + '_ ' + p.postcode + ' ' + p.city;
      return 'https://www.ratp.fr/itineraires/' + encodeURIComponent(depart + '&Gambetta_ 75020 Paris');
    } finally { window.clearTimeout(timer); }
  }

  function ouvrirRatp(event, fallback, position) {
    event.preventDefault();
    // Réserver l'onglet pendant le clic : sinon Safari bloque l'ouverture
    // asynchrone après la demande d'autorisation ou l'appel IGN.
    var onglet = window.open('about:blank','_blank');
    if (onglet) onglet.opener = null;
    fermer();
    position.then(async function(origin) {
      var destination = fallback;
      if (origin) {
        destination += '&origin=' + encodeURIComponent(origin);
        try { destination = await adresseRatp(origin); } catch(e) {}
      }
      if (onglet) {
        if (!onglet.closed) onglet.location.replace(destination);
      } else window.location.assign(destination);
    });
  }

  /* ---------- les applications proposées ---------- */
  function applisMetro(dest, origine) {
    var adresse = encodeURIComponent(dest.adresse);
    var applis = [];

    /* Plans (Apple) : en tête sur iPhone / Mac, c'est l'application attendue */
    if (estApple() && estMobile()) {
      var plans = 'https://maps.apple.com/?daddr=' + adresse + '&dirflg=r';
      if (origine) plans += '&saddr=' + encodeURIComponent(origine);
      applis.push({ id: 'plans', nom: 'Plans', icone: '🍎',
        detail: 'Itinéraire en transports', web: plans });
    }

    /* Google Maps : présent partout, ouvre l'application sur mobile */
    var google = 'https://www.google.com/maps/dir/?api=1&destination=' + adresse + '&travelmode=transit';
    if (origine) google += '&origin=' + encodeURIComponent(origine);
    applis.push({ id: 'google', nom: 'Google Maps', icone: '🗺️',
      detail: 'Itinéraire en transports', web: google });

    var ratp = lienRatp();
    applis.push({ id: 'ratp', nom: 'Bonjour RATP', icone: '🚇',
      detail: ratp.detail, web: ratp.web });
    return applis;
  }

  function applisAdresse(dest, origine) {
    var adresse = encodeURIComponent(dest.adresse);
    var applis = [];

    /* Plans (Apple) : dirflg=d pour la navigation voiture */
    if (estApple() && estMobile()) {
      var plans = 'https://maps.apple.com/?daddr=' + adresse + '&dirflg=d';
      if (origine) plans += '&saddr=' + encodeURIComponent(origine);
      applis.push({ id: 'plans', nom: 'Plans', icone: '🍎',
        detail: 'Navigation guidée', web: plans });
    }

    var google = 'https://www.google.com/maps/dir/?api=1&destination=' + adresse +
      '&destination_place_id=ChIJF8cwdNBt5kcRaUhXDrZCsKw&travelmode=driving';
    if (origine) google += '&origin=' + encodeURIComponent(origine);
    applis.push({ id: 'google', nom: 'Google Maps', icone: '🗺️',
      detail: 'Navigation guidée', web: google });

    /* Waze : navigation porte-à-porte. Le lien https ouvre l'application si
       elle est installée, sinon le calculateur web de Waze. Waze part toujours
       de la position de l'appareil : pas de paramètre de départ. */
    var waze = 'https://waze.com/ul?q=' + adresse + '&navigate=yes';
    applis.push({ id: 'waze', nom: 'Waze', icone: '🚗',
      detail: 'Navigation porte-à-porte', web: waze });
    return applis;
  }

  var MODES = {
    metro: { titre: 'Venir en métro', applis: applisMetro },
    adresse: { titre: 'Venir au restaurant', applis: applisAdresse }
  };

  /* ---------- le panneau de choix ---------- */
  var panneau = null, liste = null, titreEl = null, dernierLien = null, dejaChoisi = false;

  function construire() {
    panneau = document.createElement('div');
    panneau.className = 'itin';
    panneau.setAttribute('role', 'dialog');
    panneau.setAttribute('aria-modal', 'true');
    panneau.setAttribute('aria-labelledby', 'itin-titre');
    panneau.hidden = true;

    var fond = document.createElement('div');
    fond.className = 'itin__fond';
    fond.addEventListener('click', fermer);

    var boite = document.createElement('div');
    boite.className = 'itin__boite';

    var fermerBtn = document.createElement('button');
    fermerBtn.type = 'button';
    fermerBtn.className = 'itin__fermer';
    fermerBtn.setAttribute('aria-label', 'Fermer');
    fermerBtn.innerHTML = '&times;';
    fermerBtn.addEventListener('click', fermer);

    titreEl = document.createElement('h2');
    titreEl.className = 'itin__titre';
    titreEl.id = 'itin-titre';

    liste = document.createElement('div');
    liste.className = 'itin__liste';
    /* Dès que le visiteur touche la liste, on ne la reconstruit plus : la
       position arrive parfois juste après le clic et remplacerait la ligne
       sous son doigt. */
    var dejaLa = function () { dejaChoisi = true; };
    liste.addEventListener('pointerdown', dejaLa);
    liste.addEventListener('keydown', dejaLa);

    var copier = document.createElement('button');
    copier.type = 'button';
    copier.className = 'itin__copier';
    copier.textContent = "Copier l'adresse";
    copier.addEventListener('click', function () {
      var texte = PAR_DEFAUT.court;
      var fin = function () { copier.textContent = "Adresse copiée ✓"; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(texte).then(fin, function () {});
        } else { fin(); }
      } catch (e) { fin(); }
      window.setTimeout(function () { copier.textContent = "Copier l'adresse"; }, 2200);
    });

    boite.appendChild(fermerBtn);
    boite.appendChild(titreEl);
    boite.appendChild(liste);
    boite.appendChild(copier);
    panneau.appendChild(fond);
    panneau.appendChild(boite);
    document.body.appendChild(panneau);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panneau.hidden) fermer();
    });
  }

  function remplir(applis) {
    liste.innerHTML = '';
    applis.forEach(function (app) {
      var lien = document.createElement('a');
      lien.className = 'itin__app itin__app--' + app.id;
      lien.href = app.web || '#';
      /* Toujours un nouvel onglet : la page du restaurant n'est jamais
         remplacée. On laisse le clic suivre son cours naturel sur une vraie
         balise <a target="_blank"> plutôt que d'appeler window.open(), qu'un
         bloqueur de fenêtres peut refuser (le repli par location.assign
         écrasait alors la page du site). */
      lien.target = '_blank';
      lien.setAttribute('rel', 'noopener noreferrer');
      lien.setAttribute('data-app', app.id);
      var icone = document.createElement('span');
      icone.className = 'itin__icone';
      icone.setAttribute('aria-hidden', 'true');
      icone.textContent = app.icone;
      var nom = document.createElement('span');
      nom.className = 'itin__nom';
      nom.textContent = app.nom;
      var detail = document.createElement('span');
      detail.className = 'itin__detail';
      detail.textContent = app.detail;
      lien.appendChild(icone);
      lien.appendChild(nom);
      lien.appendChild(detail);
      /* Pas de preventDefault : le navigateur ouvre le lien dans le nouvel
         onglet, on se contente de refermer le panneau. */
      var positionPourCeLien = positionEnCours;
      lien.addEventListener('click', function (event) {
        if (app.id === 'ratp') {
          var fallback = 'https://www.google.com/maps/dir/?api=1&destination=' +
            encodeURIComponent('Station Gambetta, Place Gambetta, 75020 Paris, France') + '&travelmode=transit';
          ouvrirRatp(event, fallback, positionPourCeLien);
        } else { fermer(); }
      });
      liste.appendChild(lien);
    });
  }

  function ouvrirPanneau(dest, mode) {
    if (!panneau) construire();
    titreEl.textContent = (MODES[mode] || MODES.metro).titre;
    var applis = (MODES[mode] || MODES.metro).applis;
    /* première passe sans position : les applications partent d'elles-mêmes
       de la position de l'appareil — le visiteur peut cliquer tout de suite */
    dejaChoisi = false;
    positionEnCours = demanderPosition();
    remplir(applis(dest, null));
    panneau.hidden = false;
    document.documentElement.classList.add('itin-open');
    var premier = liste.querySelector('.itin__app');
    if (premier) premier.focus();

    var demande = positionEnCours;
    demande.then(function(origin) {
      if (!origin || demande !== positionEnCours || panneau.hidden || dejaChoisi) return;
      remplir(applis(dest, origin));
    });
  }

  function fermer() {
    if (!panneau || panneau.hidden) return;
    panneau.hidden = true;
    document.documentElement.classList.remove('itin-open');
    if (dernierLien && dernierLien.focus) { try { dernierLien.focus(); } catch (e) {} }
  }

  document.addEventListener('click', function (e) {
    var cible = e.target;
    var lien = cible && cible.closest ? cible.closest('[data-metro-route], [data-nav-route]') : null;
    if (!lien) return;
    e.preventDefault();
    dernierLien = lien;
    var mode = lien.hasAttribute('data-nav-route') ? 'adresse' : 'metro';
    var dest = {
      nom: PAR_DEFAUT.nom,
      // Deux destinations distinctes : jamais une recherche ambiguë du nom La Colline.
      adresse: mode === 'metro' ? 'Station Gambetta, Place Gambetta, 75020 Paris, France' : PAR_DEFAUT.adresse,
      lat: parseFloat(lien.getAttribute('data-map-lat')) || PAR_DEFAUT.lat,
      lng: parseFloat(lien.getAttribute('data-map-lng')) || PAR_DEFAUT.lng
    };
    ouvrirPanneau(dest, mode);
  });
})();
