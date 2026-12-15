# Consignes de maintenance du site

## Traductions obligatoires à chaque modification

À la demande du propriétaire, chaque ajout ou modification de texte du site doit inclure, dans la même livraison, ses traductions dans les 14 langues proposées : en, es, de, it, pt, nl, ar, zh, uk, ja, ko, pl, tr, hi. Le français reste la langue source.

- Mettre à jour `assets/js/i18n.js` et les dictionnaires spécifiques concernés (widgets, horaires, etc.).
- Vérifier les clés correspondant aux nœuds texte réels : modifier le balisage peut scinder une phrase et invalider une traduction existante.
- Couvrir les titres, boutons, descriptions, messages, infobulles et libellés d'accessibilité lorsque le moteur les prend en charge ; compléter sa prise en charge si nécessaire.
- Vérifier la présence des traductions pour les textes touchés dans les 14 langues, ainsi que le retour au français.
- Actualiser la version du fichier de traductions dans le HTML lorsqu'il change pour éviter les anciennes traductions en cache.
- Les noms propres, marques, adresses et valeurs numériques ne nécessitent pas de traduction artificielle.
- Ne pas modifier ni régénérer le PDF téléchargeable sans demande explicite.

Cette consigne concerne les interventions sur le dépôt : elle ne constitue pas un service de traduction automatique des changements faits hors de ces interventions.

## Version visible à chaque publication

- Le pied de la page de garde affiche un code `AAMMJJHHmm`, en heure de Paris.
- GitHub Pages/Jekyll calcule `build-version.txt` à chaque construction avec `site.time` ; `assets/js/build-version.js` lit ce fichier sans cache. Ne pas remplacer ce mécanisme par l’heure du navigateur.
- Conserver `_config.yml` (`timezone: Europe/Paris`), le traitement Jekyll de `build-version.txt`, et le numéro discret tout en bas de la page de garde, au bord droit de la fenêtre (marge minimale et safe-area), après les liens légaux dans `#cover-more`, sans le centrer avec « Confidentialité ». Ne pas ajouter `.nojekyll` sans remplacer ce mécanisme.
- La valeur HTML `2612141618` est le numéro initial demandé et le repli hors ligne/aperçu sans Jekyll. La publication utilise automatiquement le nouvel horodatage, sans commit supplémentaire ni modification du PDF.

- Ce numéro est un repère webmaster : conserver une police neutre très petite (6 px), fine, sans ombre, et une couleur fortement atténuée ; ne pas en faire un badge visible pour les clients.

## Décor de Chandeleur

- Animation autonome : `assets/chandeleur/crepe.svg`, `assets/css/chandeleur.css`, `assets/js/chandeleur.js`, inclus dans les cinq pages principales.
- Suit `FeteMedaillon` (28 janvier–4 février), aperçu via `?fete=chandeleur`. Ne pas forcer le décor toute l’année. Aucun changement au décor de Noël ni au logo.
- SVG transparent sans texte, décoratif, sans interaction ; aucun passage si mouvement réduit, retrait lorsque l’onglet est masqué, masqué à l’impression et dans la carte.
- Test : `node tools/check_chandeleur.cjs`. Pour retirer cette proposition, retirer les deux inclusions des cinq pages et ces trois fichiers autonomes.

- Chandeleur : passages de 4,8 s maximum (entrée/saut/sortie), premier délai 2–5 s puis 12–28 s. Côté et hauteur aléatoires ; poignée extérieure (miroir à gauche uniquement). Arrêter les minuteries à la sortie ou au masquage de page.

## Décor animé du Nouvel An

- `assets/js/nouvel-an.js` génère de petites particules SVG, `assets/css/nouvel-an.css` les anime sur tout le viewport ; inclus dans les cinq pages principales. Indépendant des autres fêtes.
- Suit le calendrier commun du 26 décembre au 1er janvier, aperçu `?fete=nouvel-an`.
- En boucle continue de 93 s : 31 s de confettis multicolores qui tombent et virevoltent, 31 s de ballons hélium (or, noir, argent, rubis, émeraude, saphir) qui montent, 31 s de pluie d’étincelles scintillantes. Remplace explicitement les anciens passages latéraux de 4,8 s.
- Fond transparent sans texte ni son, aucun clic intercepté, densité allégée sur mobile. Aucun décor en mouvement réduit, impression, carte ou onglet masqué. Test : `node tools/check_nouvel_an.cjs`.

- Réglage Nouvel An : PC 42 confettis / 12 ballons / 144 étincelles ; mobile 24 / 6 / 80. Traversée confettis 9–13 s, ballons 15–21 s ; étincelles 4,5–7,8 s avec scintillement contrasté à deux pics, déphasé aléatoirement.

- Ballons Nouvel An : aspect latex translucide, opacité variable du centre (.43) au bord (.85), reflets diffus distincts et nœud plus dense ; ne pas revenir au remplissage opaque/métallique. Conserver les six couleurs et le mouvement lent.

## Couronnes de l’Épiphanie

- Demande distincte du décor plein écran : pas de pluie de couronnes. Grande couronne posée sur toute la largeur du haut du médaillon de garde ; aucune couronne au-dessus du titre de garde (une seule sur cette page). La couronne du titre de l’en-tête de carte reste conservée.
- `assets/epiphanie/couronne.svg` : métal doré à reliefs, bandeau courbe, sertissages rubis/émeraude. `assets/css/epiphanie.css` ; deux images décoratives dans `index.html`, sans texte ni modification du logo source/PDF.
- Affichage uniquement via `html.fete-epiphanie-active` (2–14 janvier ou `?fete=epiphanie`), masqué à l’impression et dans la carte imprimable. Préserver les clics et les traductions des titres. Test : `NODE_PATH=/home/user/.cache/i18n-test/node_modules node tools/check_epiphanie.cjs`.

- Couronne de garde : largeur 76 % du cadre, centrée (gauche 12 %), haut −1 % ; le bandeau chevauche l’arc du logo intérieur (diamètre 64,5 % du cadre), plutôt que flotter au-dessus.

- Reflets des cinq pierres : éclats SVG brefs, cycles longs indépendants et intervalles irréguliers (pseudo-aléatoires), sans halo global ni mouvement de la couronne. Désactivés via `prefers-reduced-motion`. Version du SVG dans le HTML à actualiser après retouche.

## Saint-Valentin : pétales et Cupidon

- Décor continu plein écran de pétales SVG veloutés (38 PC / 22 mobile), chute lente 13–22 s, bascule 3D et couleurs rubis/rose. `assets/saint-valentin/petale.svg`, `assets/css/saint-valentin.css`, `assets/js/saint-valentin.js`, inclus dans les cinq pages.
- Cupidon SVG autonome (`cupidon.svg`, ailes à rémiges, boucles, drapé ivoire, arc doré) apparaît 4,6 s ponctuellement. Premier passage 7–11 s, suivants 28–45 s. Visible uniquement si le médaillon de garde est entièrement dans le viewport ; pétales seuls sur les autres pages.
- Flèche SVG (`fleche.svg`) dirigée vers le cœur du médaillon : coordonnées recalculées à la décoche, vol 850 ms et petit battement dessiné à l’impact. Annuler acteurs/trajectoire au scroll ou redimensionnement ; aucun changement du logo source ou PDF.
- Calendrier partagé 5–16 février ou `?fete=saint-valentin`. Aucune interaction capturée ni texte ajouté ; retrait/annulation onglet masqué et page quittée, pas de décor si mouvement réduit, carte imprimable ou impression. Test : `node tools/check_saint_valentin.cjs`.

## Proposition Mardi gras — entièrement retirable

- Décor SVG plein écran continu, sans séquences : serpentins satinés et rares masques vénitiens (yeux véritablement ajourés via `fill-rule=evenodd`), palette or/violet/émeraude/rubis. Aucun texte ni son ; aucune modification du logo saisonnier existant.
- Fichiers autonomes : `assets/mardi-gras/masque.svg`, `assets/mardi-gras/serpentin.svg`, `assets/js/mardi-gras.js`, `assets/css/mardi-gras.css`. Deux inclusions dans chacune des cinq pages principales ; retirer ces inclusions et fichiers suffit à supprimer cette proposition sans toucher aux autres fêtes.
- Suit le calendrier partagé Mardi gras (J−4 à J+1), aperçu `?fete=mardi-gras`. 28 serpentins et 5 masques sur PC, 16 et 3 sur mobile ; densité adaptée au franchissement de 600 px. Chute des rubans 16–26 s, masques 24–34 s ; dérive et oscillation avec départs décalés.
- Décor transparent, sans interception des clics ; retiré sur onglet masqué/page quittée, désactivé en mouvement réduit, impression et carte imprimable. Test : `node tools/check_mardi_gras.cjs`.

## Proposition Yennayer — retrait possible au profit de l’Épiphanie

- Nouveau médaillon dérivé `assets/cover/medaillon-logo-yennayer.svg` : olivier au tronc large entrelacé doré, feuillage vert issu du dessin original et olives vertes/violettes ; ⵣ sculpté dans le tronc et intégré à ses bifurcations, fond bleu/vert/jaune franc sans patine et limité au disque. Cercles, ornements et tracés du lettrage d’origine conservés. Aucun changement au logo original ni au PDF.
- Reconstruction déterministe sans dépendance externe : `python3 tools/build_yennayer_svg.py`. La structure des 12 sous-chemins du chemin « or » est contrôlée avant extraction des deux sous-chemins de l’ancien arbre. Petits reflets rares sur quelques feuilles, désactivés si mouvement réduit.
- Objet `yennayer` dans `assets/js/fetes-medaillon.js`, alias `nouvel-an-kabyle`/`nouvel-an-amazigh`. Date unique : **12 janvier**, date de Paris. Priorité en cas d’égalité (12 janvier tombant un dimanche de l’Épiphanie). Les couronnes de l’Épiphanie se masquent par changement de classe ; le 13, retour à l’Épiphanie.
- Aperçu `?fete=yennayer`, ou forcer l’Épiphanie via `?fete=epiphanie`. Pour supprimer cette proposition : retirer l’objet Yennayer du registre, le SVG dédié, son générateur et son test ; le calendrier antérieur reprend automatiquement, sans toucher à l’Épiphanie. Actualiser la version du registre dans les cinq pages après toute modification.
- Test : `NODE_PATH=/home/user/.cache/i18n-test/node_modules node tools/check_yennayer.cjs` (2024–2040, transitions, dessin, lettrage et couronnes).

- Révision Yennayer d’après la référence utilisateur : privilégier un logo d’olivier au tronc nettement épais, racines évasées, branches effilées et feuilles plus grandes et bien séparées. Le ⵣ doit fusionner avec la structure du tronc ; ne pas rétablir le grand symbole rouge indépendant derrière l’arbre. Référence utilisée pour les proportions uniquement, dessin SVG original sans filigrane.

- Dernière direction Yennayer : respecter les aplats bleu `#0099cc`, vert `#009933`, jaune `#ffdd00`, sans voile sombre. Arbre dans le langage du logo original : feuillage source réutilisé, tronc/branches dorés (`lcgGold`) et olives discrètes. ⵣ fusionné aux fibres entrelacées du tronc, sans emblème rouge rapporté. Ne pas revenir à une écorce grise/brune ou à un feuillage généré d’un autre style.
