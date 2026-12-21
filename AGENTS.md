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

## Proposition Yennayer — arbre original restauré, retrait possible

- La version d’olivier redessinée est annulée. `assets/cover/medaillon-logo-yennayer.svg` repart des tracés exacts de l’arbre, des collines, du feuillage et du lettrage du logo restaurant original. Seuls le fond tricolore et les fibres dorées ⵣ du tronc sont adaptés. Aucun changement au logo source ou PDF.
- Fond bleu `#0099cc`, vert `#009933`, jaune `#ffdd00`, sans voile sombre. Le ⵣ utilise les mêmes filets dorés que le tronc pour former une fusion graphique, pas un emblème posé derrière. Pas d’olivier massif ni de grappes ajoutées.
- Génération déterministe : `python3 tools/build_yennayer_svg.py`. Objet `yennayer` dans `assets/js/fetes-medaillon.js`, alias `nouvel-an-kabyle`/`nouvel-an-amazigh`. Date unique inchangée : **12 janvier**, date de Paris, priorité sur l’Épiphanie ce jour-là. Le 13 retour automatique à l’Épiphanie et ses couronnes. Logo habituel hors fêtes et autres événements inchangés.
- Aperçu `?fete=yennayer`, forcer l’Épiphanie via `?fete=epiphanie`. Retrait complet : retirer l’objet du registre, le SVG, le générateur et le test ; l’Épiphanie reprend le 12. Actualiser la version du registre dans les cinq pages.
- Test : `NODE_PATH=/home/user/.cache/i18n-test/node_modules node tools/check_yennayer.cjs` (dates 2024–2040, transitions et conservation des tracés originaux).

## Taille du médaillon de garde et zoom

- `assets/css/cover-medallion-size.css` (écran uniquement) impose un cadre carré occupant la largeur utile de son conteneur (dimensions de référence : plafond compact de 380 px sur grand écran, 300 px sous 640 px de largeur). La garde grandit et le document défile si la hauteur ne suffit pas.
- `sizeCoverMedallion()` dans `index.html` suit uniquement `cont.clientWidth` : ne jamais reprendre un budget calculé en retranchant titre/bouton/pied de la hauteur d’écran. Cela faisait rétrécir le logo au zoom ou avec de grands caractères. Exclure `carte-doc` et les vues masquées ; écritures conditionnelles pour stabiliser ResizeObserver.
- Test logique : `node tools/check_cover_medallion_width.cjs`. Test Chromium optionnel : `tools/check_cover_medallion_size.cjs` (playwright + @sparticuz/chromium, bibliothèques système nécessaires). Dans le sandbox de cette retouche, le test navigateur n’a pas pu démarrer : `libnspr4.so` manquante ; ne pas présenter les simulations de zoom comme une validation Safari réelle.

- Cascade taille médaillon : l’ancienne règle `#cover-section .cover-brand + .medallion-container` a une classe de plus que `#cover-section .medallion-container`. Les règles finales doivent utiliser `#cover-section .cover-page .medallion-container` pour atteindre cette spécificité, puis gagner par ordre de chargement. Média mobile à plat (`@media screen and (max-width:640px)`), pas imbriqué.

## Signatures SVG des 15 fêtes à la place des grains de café

- `tools/seasonal_signatures.py` régénère uniquement les petits motifs en bas des 15 médaillons de fête. Le logo habituel conserve ses trois grains. Les anciens grains (sous-chemins 6–11 de la source) et anciens groupes de motifs placés vers y=1745/1755 sont retirés avant insertion ; opération idempotente.
- Signature fixe `#seasonal-signature` centrée en (1000,1777), échelle 1,05 ; trois éléments, centre plus haut, aucun texte ni halo. Définitions locales préfixées `signature-`. Ne pas modifier les arbres, fonds ou lettrages en retouchant ces motifs.
- Motifs validés : ballons or/argent/noir ; couronne/amandes ; blé/olives ; crêpes pliées ; bouton de rose/pétales ; masque/serpentins ; trèfles à trois feuilles ; œufs ; rose/boutons ; clé de sol/notes ; cocarde/rubans ; houblon/orge ; citrouille/feuilles mortes ; raisin/feuilles de vigne ; trois boules de Noël (rubis, or, émeraude).
- Le générateur Yennayer appelle `decorate(root,'yennayer')` pour préserver sa signature à chaque reconstruction. Retoucher le dessin de fête dans le module, pas seulement dans le SVG généré.
- Test : `python3 tools/check_seasonal_signatures.py`. `tools/seasonal_signatures_baseline.json` contient les empreintes XML canoniques hors motifs, prises avant cette campagne : prouve que les autres parties de chaque logo ne changent pas. Ne pas régénérer aveuglément ces empreintes pour faire passer un test.
- Après retouche, actualiser la version du registre de fêtes dans les cinq pages et les URLs d’images de `preview-fetes.html`. Aucun PDF à régénérer.

- Correction après revue : Épiphanie sur fond bleu roi lumineux (`#3569dc` → `#18388a`), lettres remplies d’or (`url(#lcgGold)`, pas d’intérieur brun), Chandeleur conserve le fond beurre/caramel. Empreinte hors motif Épiphanie mise à jour uniquement pour ce fond autorisé. Halloween : restaurer les **trois têtes de citrouille originales**, visages/yeux jaunes/dents compris, positions et échelles d’origine ; `ORIGINAL_PUMPKIN` dans le générateur. Ne pas remettre citrouille sans visage et feuilles mortes en signature.

- Signature Noël : trois boules uniquement, centrale dorée plus haute, latérales rubis/émeraude ; collerettes et anneaux fins, reflets doux. Ne pas rétablir rameaux de sapin ou pomme de pin à cet emplacement.

## Saint-Patrick — brise validée, lutin rejeté et retiré

- Conserver uniquement la brise de trèfles et les pièces dorées, validées par le propriétaire. **Ne pas rétablir le lutin roux ni son chapeau**, jugés insatisfaisants : SVG, CSS et logique d’apparition supprimés.
- Fichiers : `assets/saint-patrick/{trefle,piece}.svg`, `assets/css/saint-patrick.css`, `assets/js/saint-patrick.js`, inclus dans les cinq pages principales. Aucun changement au médaillon ou à sa signature.
- Brise SVG plein écran : 24 trèfles à trois feuilles + 3 pièces sur PC ; 13 + 2 sur mobile. Dérive diagonale lente 18–30 s, pièces tournant sur leur tranche. Aucun clic intercepté, son ou halo.
- Calendrier 10–20 mars, aperçu `?fete=saint-patrick`. Retrait onglet masqué/page quittée ; désactivation mouvement réduit, carte imprimable et impression. Test : `node tools/check_saint_patrick.cjs`.

## Décor de Pâques

- `assets/paques/{oeuf,fleur,lapin,terrier}.svg`, `assets/css/paques.css`, `assets/js/paques.js`, inclus dans les cinq pages. **Aucune plume** : œufs décorés et fleurs printanières en dérive lente continue. 25 fleurs + 6 œufs PC ; 15 + 4 mobile.
- À intervalles espacés, deux trous de terrier apparaissent dans le viewport ; un seul lapin par passage, avec pattes avant/arrière, chevilles et oreilles réellement animées dans le SVG. Émergence verticale, course puis plongée dans le second trou, avec masque SVG du sol et rebords au premier plan. Traversées accélérées 3,8–4,6 s ; première visite 5–8 s puis pauses 23–38 s. Les sens alternent. Terriers et lapins disparaissent ensuite ; seuls œufs/fleurs restent continus.
- Retrait de tous les acteurs et minuteries au masquage/sortie/resize ; fond transparent, aucun clic capturé, mouvement réduit et impression respectés. Calendrier partagé Pâques (J−8 à J+7), aperçu `?fete=paques`. Aucun changement du médaillon, de sa signature, du logo original ou du PDF.
- Test : `node tools/check_paques.cjs` ; XML des quatre SVG contrôlé. Possibilité de retirer ce décor indépendamment des autres fêtes via les deux inclusions et ces fichiers autonomes.

- Pâques : ne plus faire glisser un lapin figé ni afficher deux lapins. Le même point sert au centre du trou et au départ/arrivée du trajet ; le corps doit disparaître **sous** le sol, pas en fondu hors de l’écran. Conserver les œufs/fleurs sans changement.

- Correctif scroll mobile Pâques : ne jamais reconstruire le décor sur un `resize` de hauteur seule (barre d’adresse mobile). Distance de chute figée en pixels à la création via `--fall-mid`/`--fall-end`, sans `dvh` animé. Seul un changement de largeur reconstruit le décor. Test de régression : plusieurs variations de hauteur doivent conserver les mêmes particules, distances, terriers et minuteries.

## Traîneau original validé
- Le Père Noël et les rennes de `assets/noel-original/traineau.svg?v=4` sont validés par le propriétaire : utiliser ce dessin dans le décor Noël, ne pas restaurer l’ancien. Création originale ; les références externes de travail ne doivent être ni versionnées ni publiées.
- `assets/js/christmas.js` conserve neige, calendrier, parcours, miroir et protections existantes ; le traîneau est maintenant un bouton qui projette cinq cadeaux à chaque clic/toucher/activation clavier. Le point de sortie suit le sac, inversé dans le sens retour. Cap de 50 acteurs, suppression en fin d’animation/masquage/sortie du thème.
- Intégration sur les cinq pages avec cache `202612-original-v1`. Aucun autre thème ni logo de Noël modifié. Test `tools/check_christmas.cjs` et atelier `tools/check_noel_original.cjs`.

## Neige du médaillon Noël
- Demande propriétaire : dépôts naturels sur le haut du médaillon et arbre chargé de neige. `tools/build_christmas_snow.py` ajoute deux groupes dédiés à la seule variante `medaillon-logo-noel-full.svg` : amas asymétriques suivant la courbure supérieure, croissants neigeux sur les 75 feuilles et charges sur les branches. Tronc, texte, signature à trois boules et géométrie historique conservés.
- Le générateur de signatures réapplique cette décoration ; contrôle d’intégrité excluant uniquement ces groupes ajoutés, sans changer le baseline historique. Cache partagé `202612-snow-v5`. Le logo habituel et les autres fêtes restent inchangés.

## Congères sur les boutons à Noël
- `christmas.js` décore les boutons natifs, rôles button et liens de type btn/button des cinq pages avec un span aria-hidden à motif SVG original (`assets/noel-original/bouton-neige-{0,1,2}.svg`). Trois silhouettes irrégulières stables, dégradé blanc/bleuté et ombre de contact, couche mince pour préserver les libellés. Aucun pseudo-élément écrasé, aucun événement de clic ajouté. Le traîneau et les cadeaux sont exclus.
- Position relative ajoutée uniquement aux contrôles statiques, dimensions inchangées, pointer-events none ; contrôles dynamiques et traductions suivis via MutationObserver groupé par frame. Pas de calcul sur scroll/resize. Neige statique conservée en mouvement réduit, retirée hors Noël/en impression/carte-doc. Cache Noël `202612-button-snow-v2`.

- Correction congères boutons : motif peint dans un span `inset:0; border-radius:inherit` suivant exactement les angles du bouton ; aucune partie positionnée hors du contrôle ni ombre détachée. Style posé sur le bord comme « Menu et carte », sans lévitation sur les pilules. Cache Noël `202612-button-snow-v3`.

- Suppression du vide supérieur des congères : les trois motifs sont désormais opaques dès y=0 sur toute leur largeur ; seul le contour inférieur est irrégulier. Span `inset:-1px` pour recouvrir également le trait de bordure sans changer la taille du bouton. Cache motifs v2, intégration Noël `202612-button-snow-v4`.

- Noël : les deux anciennes courbes blanches ondulées traversant les collines (`M520,1050…` et `M620,1080…`) sont supprimées à la demande du propriétaire. Préserver les collines dorées et les nouveaux amas sur l’arbre/couronne. Générateur et baseline mis à jour uniquement pour ce retrait ciblé. Cache médaillons `202612-snow-v6`.

- Communication et publication : ne pas citer de sites tiers utilisés comme références visuelles dans le site, les aperçus ou la documentation. Conserver les références de travail hors du dépôt publié. Cette règle ne dispense pas de respecter les licences et attributions obligatoires des dépendances réellement utilisées.

- Ordre des boutons de contact : téléphone avant Instagram, sur la couverture et dans les pieds de page des cinq pages. Conserver les liens, icônes et libellés ; ne pas rétablir l’ancien ordre lors de la génération.

## Cartes photo et neige : ancrage / navigation
- La neige des commandes `.food-card__toggle`, `.hh-line__toggle`, `.price-line__toggle`, `.beer-row__toggle` se fixe sur la **carte parente encadrée**, pas sur le bouton intérieur décalé par le padding. Aucun double amas intérieur/extérieur ; pas de changement des dimensions des cartes.
- `LCGClosePhotoPanels()` ferme tiroirs et visionneuse avant de quitter la carte ou de changer de rubrique, remet les attributs ARIA et commandes « Tout voir » en phase, sans détruire ni recharger les images déjà chargées. Ne pas restaurer le focus dans une section qu’on masque.
- `stopCoverMotion()` invalide aussi `__menuSwitchGen` et les deux RAF différées des photos ; les callbacks vérifient section active et menu visible. Empêcher un défilement vers un élément masqué après retour à l’accueil.
- Tests : `node tools/check_drink_navigation.cjs` (DOM réel, 3 cycles, conservation des nœuds images, neige sur cadre, annulation de scroll) et tests Noël/i18n. Cache Noël `202612-button-snow-v5`. Ces tests DOM ne remplacent pas la vérification visuelle sur téléphone.

## Aperçus des rubans thématiques
- Ruban retenu comme direction graphique ; galerie `preview-rubans.html`, accueil de test `preview-rubans-canvas.html`, SVG dans `previews/rubans/`. Générateur `tools/build_ribbon_gallery.py` : 15 palettes et libellés, Noël « JOYEUX NOËL », sans modification de la disposition du site. Les rubans sont encore dans les aperçus, pas dans les médaillons publics. Préparer les traductions avant intégration publique.
- Les anciennes pages `preview-noel-original.html`, `preview-signature-noel.html`, `preview-signature-oktoberfest.html` sont supprimées à la demande du propriétaire. Ne pas les régénérer. Les dessins de travail sont conservés.

## Prix boissons et cocktails — correctif de grille
- Ne jamais positionner `.price-line__price`, `.price-line__chevron`, `.hh-line__price`, `.hh-line__hh` ou `.hh-line__chevron` en absolu avec des coordonnées communes. Ces éléments doivent rester dans leurs colonnes de grille, `position:static`, prix et HH séparés.
- Dans `#cocktails .duo-grid`, ne pas rediviser `.hh-list--cols` en deux : chaque panneau occupe déjà une demi-page. Listes et colonnes internes empilées, pour éviter quatre cartes trop étroites en paysage/PC.
- Test géométrique Chromium : `tools/check_price_layout_browser.cjs`, largeurs 320,390,844,932,1440, contrôle de chaque prix dans son cadre, absence de chevauchement tarifs/nom et retour accueil. Captures hors Git dans `.cache/price-layout/`.
- Chromium utilisable ici via `@sparticuz/chromium@133.0.0` et `playwright-core` avec `AWS_EXECUTION_ENV=AWS_Lambda_nodejs20.x` défini avant chargement (bibliothèques du paquet). Tests validés Chromium ; Safari iOS réel reste à contrôler.

## Largeur et hauteur des cartes boissons/cocktails
- Les `.price-line` et `.hh-line` remplissent 100 % de leur colonne (border-box), sans modifier les marges des panneaux ni les colonnes de prix.
- `assets/js/card-layout.js` harmonise les hauteurs par `.price-list` / `.hh-list`, sur le maximum naturel de la rubrique. Recalcul à la navigation, au redimensionnement, à la traduction et au chargement des polices. Les photos ouvertes ne déterminent pas la hauteur commune.
- Les hauteurs fixes universelles sont interdites : chaque rubrique garde son propre maximum, recalculé en paysage/portrait. Le supplément sans photo suit aussi la hauteur de sa rubrique.
- Le test navigateur `tools/check_price_layout_browser.cjs` vérifie aussi l'égalité des hauteurs et la pleine largeur des cartes dans les listes à une colonne, sur cinq formats. Le recalcul différé utilise setTimeout pour ne pas dépendre de la boucle d'animation du défilement.

## Bouton de réservation — libellé et visibilité
- Sur la couverture, libellé français exact `RÉSERVER MA TABLE`, destination `reservation.html` conservée. Traductions dans les 14 langues de `assets/js/i18n.js` ; test de traduction, retour français et destination dans `tools/check_i18n.cjs`.
- Mise en avant discrète : fond doré translucide renforcé, bordure dorée claire et ombre légère. Garder les dimensions, la police et la disposition de la rangée existante, sans animation supplémentaire.

## Bouton Menu & Carte en paysage
- La `.cover-action` de l'accueil conserve au minimum le gabarit portrait : texte .96rem, padding 10px 18px, hauteur minimale 44px, largeur naturelle limitée à 100 %. Ne pas rétablir sa miniaturisation selon la hauteur de fenêtre.
- `tools/check_cover_action_browser.cjs` compare dimensions et taille du texte sur deux paires portrait/paysage en Chromium. Médaillon et autres boutons inchangés.

## Palette stable et préférence système sombre
- Le site conserve sa palette conçue (violet/or, panneaux clairs) indépendamment de `prefers-color-scheme`. Les cinq pages publiques déclarent `meta color-scheme=light` et `:root { color-scheme: only light; }` dès le head, avant le rendu, sans JS.
- Ne pas annoncer `dark light` sans véritable palette sombre testée. Ne pas filtrer les photos, inverser les couleurs ni désactiver `forced-colors` : préserver les préférences d'accessibilité.
- `tools/seo_meta.py` conserve cette déclaration pour les métadonnées générées. Régénérer les deux aperçus après modification.
- Test `tools/check_color_scheme_browser.cjs` : cinq pages, portrait/paysage/PC, comparaison des couleurs/fonds/filtres/styles natifs en préférences light/dark dans Chromium. Le test ne garantit pas le rendu des extensions de recoloration forcée ni Safari réel.

## Descriptions des entrées sans puce
- `.food-card__note` dans `#entrees` : bloc sous le nom, sans pseudo-élément décoratif, sans retrait horizontal. Chaque accompagnement occupe sa propre ligne alignée avec le h5 ; textes/prix/traductions inchangés.
- `tools/check_description_alignment_browser.cjs` vérifie les descriptions des entrées : absence de puce CSS, position sous le nom et même bord gauche, en portrait/paysage/PC dans Chromium. Ne pas appliquer aux véritables listes de choix des formules.

## Neige sur les titres de rubrique (Noël uniquement)
- Les `.panel__title` sont inclus dans `assets/js/christmas.js` : un seul dépôt enfant `.xmas-button-snow`, ancrage relatif sans modifier les dimensions. Motif fin 10px, décalage vertical -3px dans christmas.css. Préserver les lettres et les étoiles existantes.
- Cache neige CSS/JS des cinq pages : `202612-button-snow-v6`. Hors Noël et à l'impression, aucun dépôt ; statique en mouvement réduit comme les boutons.
- Tests : `node tools/check_christmas.cjs` et `node tools/check_christmas_titles_browser.mjs` (toutes les rubriques des huit onglets, portrait/paysage/PC, gabarit et position des lettres, absence hors Noël).

## PDF téléchargeable : publication ciblée autorisée
- Demande explicite : PDF neuf pages ; page 2 = Entrées, Planches & croques, Omelettes, **Salades en dernier** ; page 3 = Plats, Burgers, Pâtes, accompagnements, **Couscous en dernier** (six recettes + disponibilité vendredi/samedi midi et soir). La Royale contient poulet/agneau/bœuf, sans merguez. Répartition uniquement PDF : ordre du site inchangé.
- Les pages 2/3 suivent les descriptions du site sans puces ; page 5 place Sirop à l'eau avant Supplément Sirop. Tous les prix utilisent la virgule décimale.
- Préserver les pages approuvées 1/4/6/7/9 et le dessin original de la page crêpes (8). La version publiée du PDF constitue cette référence ; ne pas la remplacer par l'ancien brouillon local des crêpes. Sur la page 8, seuls les sept prix sont réécrits avec virgules et les mêmes familles de fontes, tailles, couleurs et positions.
- Pipeline ciblée : `pip install -r tools/requirements-pdf.txt`, `npm install`, puis **`npm run build:download`**. Elle compose avec build_carte.py, rend vers `.cache/pdf-download/generated.pdf`, vérifie les données, puis `tools/update_download_pdf.py` remplace les seules pages 2/3/5 du PDF publié et conserve les autres. Publication atomique. Pour une autre rubrique, étendre explicitement les pages remplacées plutôt que publier un rendu brut : les anciennes commandes de rendu brut ne préservent pas la page crêpes approuvée.
- Correction de rendu papier : forcer `--carte-scale:1` à la capture (pas de réduction responsive de l'aperçu). --out accepte un chemin absolu. Aucun contournement des contrôles de débordement/cadrage.
- Tests : `node tools/check_download_pdf.cjs` (données/site, descriptions/prix, pagination, sirops) ; `python3 tools/check_download_pdf.py` (neuf pages A4 non vides, sept prix crêpes). Options `--generated chemin` et `--reference chemin` : comparaison au pixel des pages actualisées et des cinq pages inchangées. Contrôle visuel réalisé sur pages 2/3/5/8 avant publication.
- Seul `Carte_LaCollineGambetta.pdf` est versionné ; HTML/JPEG de composition et références de contrôle restent ignorés. Cette demande autorise explicitement la modification du PDF auparavant exclu des envois.

## PDF impression : médaillon original, textes vectoriels et bandeau frites
- Cette évolution remplace la publication ciblée 2/3/5 : `npm run build:download` recompose et publie les huit pages hors crêpes en vectoriel ; la page 8 approuvée est conservée telle quelle depuis le PDF publié. Ne pas utiliser l'ancien rendu JPEG pour le téléchargement haute définition.
- `tools/render_carte_vector.mjs` conserve les textes/fontes et les dessins compatibles dans le PDF ; les effets et images conservent leur résolution intégrée. Aucun agrandissement artificiel des anciennes pages raster. Papier de rendu 1180×1600 px pour conserver les media queries de composition, puis recadrage **vectoriel** A4 dans update_download_pdf.py. Neuf pages, textes sélectionnables et fontes embarquées sur toutes les pages.
- `extract_cover` conserve le SVG intérieur du site (`assets/cover/medaillon-logo-noir-brillant.svg`), sans substitution par la façade. Forcer l'image web visible et l'image print cachée dans le document PDF ; retirer la couronne et tous les scripts de fête du fragment de couverture. Le site reste inchangé.
- Page 3 : Plats, Burgers, Pâtes, Couscous, puis **bandeau Assiette de frites en dernier**, en bas de page. La présence du bandeau après le couscous est vérifiée dans le DOM et le texte du PDF.
- Bandeau PDF uniquement : `.accent-band` fond beige #f6efdf, contour 6px de composition #432155, tous les textes #321340, opacité 1 ; motif assombri. Contraste mesuré 14,1:1. Titre/notes un peu renforcés pour la lecture. Ne pas seulement recolorer `.panel--accent` : le fond visible appartient à son enfant `.accent-band`.
- Contrôles : pipeline `npm run build:download`, test DOM/site `check_download_pdf.cjs`, contrôle Python des neuf pages A4 et des fontes/textes, preuve au pixel de la page crêpes avec `--reference`, vérification des couleurs/bordure/contraste et du cadrage à chaque capture. Visuel de couverture et page 3 contrôlé avant livraison.

## Bouton MENU & CARTE du PDF : doré brillant vectoriel
- Le fond de `.cover-action` dans le PDF est un SVG natif `.pdf-menu-gold` injecté par extract_cover : dégradé #d4a634 / #faf5d6 / #e7dfb4 / #b2821b inspiré des pastilles Classique/Gourmande, reflet blanc translucide. Pas de bitmap, pas de box-shadow CSS rasterisée sur ce bouton.
- Le SVG est absolu derrière le texte, sans modifier la taille ni le lien. Neutraliser le stroke hérité des icônes sur ses chemins pour éviter une ligne traversant le libellé. La page d'accueil web et la page crêpes restent inchangées.
- Pipeline vectorielle et check_download_pdf.cjs vérifient les deux dégradés et la destination du lien ; contrôle visuel du bouton dans le PDF.

## Ombres du PDF : papier blanc et relief sans masque gris
- Sur les pages de contenu du PDF : fond blanc #fff ; panneaux blancs, couleurs internes des formules conservées. Aucun changement sur le site.
- Désactiver `box-shadow`, `text-shadow` et les filtres flous des encarts, pastilles et icônes : certains lecteurs mobiles affichent leurs masques de transparence comme des cadres gris. Conserver le traitement de couverture et la page crêpes approuvée.
- Relief très discret via `.pdf-card-relief` : SVG natif de 5px de composition sous le bord inférieur des panneaux/cartes, dégradé **opaque** #eeeaf0 vers #fff, sans filtre, alpha ni masque. Position absolue : aucune modification de la pagination ou des dimensions.
- Le rendu contrôle la blancheur du papier, l'absence de box-shadow/blur/drop-shadow sur chaque page générée, le cadrage et les données. Page Formules contrôlée visuellement après rendu final ; la marge de papier des huit pages de contenu est vérifiée blanche au pixel.
- L'envoi inclut aussi le fond doré/reflet vectoriel du bouton de couverture préparé à la demande précédente.

## Reflet métallique renforcé et lien PDF vérifié
- Bouton PDF MENU & CARTE : doré plus contrasté, deux bandes lumineuses diagonales, reflet clair sur le haut et liseré métallique. Dégradés SVG opaques (sans masque alpha ni ombre floue), texte violet lisible, dimensions inchangées.
- Attention : `show_pdf_page` préserve le dessin mais perd les annotations de lien. `render_carte_vector.mjs` relève le rectangle réel du bouton et sa destination dans cover-link.json ; update_download_pdf.py réinsère explicitement une annotation URI invisible dans le PDF assemblé. Aucune URL imprimée sur le bouton.
- check_download_pdf.py vérifie le lien dans le PDF final (une seule annotation vers https://lacollinegambetta.com/#menu-nav-anchor, rectangle contenant MENU), pas uniquement dans le HTML.

### Correction couleur du bouton PDF (référence photo utilisateur)
Le dégradé doux doré/crème remplace désormais les bandes de reflet et la calotte brillante : or clair à gauche, crème lumineux vers le premier tiers, or plus soutenu à droite. Conserver les dimensions et le texte ✦ MENU & CARTE ✦. Cette consigne remplace le précédent reflet métallique renforcé. La destination invisible exacte est désormais https://lacollinegambetta.com/index.html#menu-nav-anchor ; contrôlée dans le PDF final. Aucun changement du site.

### Synchronisation exacte du doré crêpes vers la couverture PDF
Le fond de MENU & CARTE reprend maintenant la règle finale du site `html:not(.carte-doc) #crepes .crepe-formula-card__label` : `linear-gradient(120deg,#d4a634,#faf5d6 35%,#e7dfb4 64%,#b2821b)`. Ne plus approximer les couleurs depuis une photo. L'équivalent SVG utilise userSpaceOnUse, ligne (31.143594,-53.942286)→(328.856406,117.942286) pour le viewBox 360×64 : cela respecte l'angle CSS malgré la forme allongée. Test DOM des couleurs/positions et de la présence de la règle source. Lien invisible inchangé et contrôlé dans le PDF final. Le reflet est fixe, sans animation ; aucune modification du site ou de la page crêpes approuvée.
