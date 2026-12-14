/* Carrousel d'avis Google Places. Les commentaires sont chargés à l'ouverture
   de la page et conservés uniquement en mémoire vive. */
(function () {
  'use strict';
  if (document.documentElement.classList.contains('carte-doc')) return;

  var section = document.getElementById('cover-reviews-section');
  if (!section || !window.fetch) return;
  var $ = function (id) { return document.getElementById(id); };
  var title = $('cover-reviews-title');
  var status = $('google-reviews-status');
  var loadButton = $('google-reviews-load');
  var summary = $('google-reviews-rating');
  var stars = $('google-reviews-stars');
  var starsFill = $('google-reviews-stars-fill');
  var score = $('google-reviews-score');
  var carousel = $('google-reviews-carousel');
  var viewport = $('google-reviews-viewport');
  var slide = $('google-reviews-slide');
  var previous = $('google-reviews-previous');
  var next = $('google-reviews-next');
  var rotation = $('google-reviews-rotation');
  var rotationPath = rotation && rotation.querySelector('path');
  var dots = $('google-reviews-dots');
  var position = $('google-reviews-position');
  var disclosure = $('google-reviews-disclosure');
  var disclosureText = $('google-reviews-disclosure-text');
  var policy = $('google-reviews-policy');
  var attributions = $('google-reviews-attributions');
  var allReviews = $('google-reviews-all');
  var mapsAttribution = $('google-reviews-maps');
  if ([title, status, loadButton, summary, stars, starsFill, score,
    carousel, viewport, slide, previous, next, rotation, rotationPath, dots, position,
    disclosure, disclosureText, policy, attributions, allReviews, mapsAttribution]
    .some(function (el) { return !el; })) return;

  var COPY = {
    fr: {
      title:'Avis Google', loading:'Chargement des avis Google…', retry:'Réessayer', error:'Les avis Google ne sont pas disponibles pour le moment.', empty:"Aucun avis écrit de 4 ou 5 étoiles n’est disponible dans la sélection fournie par Google.", loaded:function (n) { return n + ' avis chargés.'; }, prev:'Avis précédent', next:'Avis suivant', reviewWord:'avis', position:function (i,n) { return 'Avis ' + i + ' sur ' + n; }, visit:'Visite : ', posted:'Publié ', translated:'Texte traduit par Google.', disclosure:"Sélection parmi les avis fournis par Google : 4 et 5 étoiles, meilleure note puis plus récents à note égale.", policy:'Politique Google sur les avis', all:'Tous les avis', keyboard:'Utilisez les flèches gauche et droite pour parcourir les avis.', rating:function (v) { return 'Note moyenne Google : ' + v + ' sur 5'; }, avatar:'Photo de profil de ', authorProfile:'Ouvrir le profil Google de '
    },
    en: {
      title:'Google reviews', loading:'Loading Google reviews…', retry:'Try again', error:'Google reviews are unavailable right now.', empty:"No written 4- or 5-star review is available in the selection supplied by Google.", loaded:function (n) { return n + ' reviews loaded.'; }, prev:'Previous review', next:'Next review', reviewWord:'reviews', position:function (i,n) { return 'Review ' + i + ' of ' + n; }, visit:'Visited: ', posted:'Posted ', translated:'Translated by Google.', disclosure:"Selected from reviews supplied by Google: 4 and 5 stars, highest rating first, then newest for equal ratings.", policy:'Google review policy', all:'All reviews', keyboard:'Use the left and right arrow keys to browse reviews.', rating:function (v) { return 'Google average rating: ' + v + ' out of 5'; }, avatar:'Profile photo of ', authorProfile:'Open Google profile for '
    },
    es: {
      title:'Opiniones de Google', loading:'Cargando opiniones de Google…', retry:'Intentar de nuevo', error:'Las opiniones de Google no están disponibles ahora.', empty:"No hay reseñas escritas de 4 o 5 estrellas en la selección facilitada por Google.", loaded:function (n) { return n + ' opiniones cargadas.'; }, prev:'Opinión anterior', next:'Opinión siguiente', reviewWord:'opiniones', position:function (i,n) { return 'Opinión ' + i + ' de ' + n; }, visit:'Visita: ', posted:'Publicado ', translated:'Texto traducido por Google.', disclosure:"Selección de las reseñas facilitadas por Google: 4 y 5 estrellas, por mejor puntuación y después por fecha más reciente a igual puntuación.", policy:'Política de opiniones de Google', all:'Todas las opiniones', keyboard:'Usa las flechas izquierda y derecha para recorrer las opiniones.', rating:function (v) { return 'Valoración media de Google: ' + v + ' sobre 5'; }, avatar:'Foto de perfil de ', authorProfile:'Abrir el perfil de Google de '
    },
    de: {
      title:'Google-Bewertungen', loading:'Google-Bewertungen werden geladen…', retry:'Erneut versuchen', error:'Google-Bewertungen sind momentan nicht verfügbar.', empty:"Die von Google bereitgestellte Auswahl enthält keine schriftliche Bewertung mit 4 oder 5 Sternen.", loaded:function (n) { return n + ' Bewertungen geladen.'; }, prev:'Vorherige Bewertung', next:'Nächste Bewertung', reviewWord:'Bewertungen', position:function (i,n) { return 'Bewertung ' + i + ' von ' + n; }, visit:'Besuch: ', posted:'Veröffentlicht ', translated:'Von Google übersetzt.', disclosure:"Auswahl der von Google bereitgestellten Bewertungen: 4 und 5 Sterne, höchste Bewertung zuerst, bei gleicher Bewertung die neuesten zuerst.", policy:'Google-Richtlinie zu Bewertungen', all:'Alle Bewertungen', keyboard:'Mit den Pfeiltasten links und rechts durch die Bewertungen blättern.', rating:function (v) { return 'Google-Durchschnitt: ' + v + ' von 5'; }, avatar:'Profilbild von ', authorProfile:'Google-Profil öffnen: '
    },
    it: {
      title:'Recensioni Google', loading:'Caricamento delle recensioni Google…', retry:'Riprova', error:'Le recensioni Google non sono disponibili al momento.', empty:"La selezione fornita da Google non contiene recensioni scritte da 4 o 5 stelle.", loaded:function (n) { return n + ' recensioni caricate.'; }, prev:'Recensione precedente', next:'Recensione successiva', reviewWord:'recensioni', position:function (i,n) { return 'Recensione ' + i + ' di ' + n; }, visit:'Visita: ', posted:'Pubblicata ', translated:'Testo tradotto da Google.', disclosure:"Selezione delle recensioni fornite da Google: 4 e 5 stelle, prima il voto più alto, poi le più recenti a parità di voto.", policy:'Norme di Google sulle recensioni', all:'Tutte le recensioni', keyboard:'Usa le frecce sinistra e destra per scorrere le recensioni.', rating:function (v) { return 'Valutazione media Google: ' + v + ' su 5'; }, avatar:'Foto del profilo di ', authorProfile:'Apri il profilo Google di '
    },
    pt: {
      title:'Avaliações do Google', loading:'A carregar avaliações do Google…', retry:'Tentar novamente', error:'As avaliações do Google não estão disponíveis neste momento.', empty:"A seleção fornecida pelo Google não contém avaliações escritas de 4 ou 5 estrelas.", loaded:function (n) { return n + ' avaliações carregadas.'; }, prev:'Avaliação anterior', next:'Avaliação seguinte', reviewWord:'avaliações', position:function (i,n) { return 'Avaliação ' + i + ' de ' + n; }, visit:'Visita: ', posted:'Publicada ', translated:'Texto traduzido pelo Google.', disclosure:"Seleção das avaliações fornecidas pelo Google: 4 e 5 estrelas, primeiro a melhor nota e depois as mais recentes com a mesma nota.", policy:'Política de avaliações do Google', all:'Todas as avaliações', keyboard:'Use as setas esquerda e direita para percorrer as avaliações.', rating:function (v) { return 'Classificação média do Google: ' + v + ' em 5'; }, avatar:'Foto de perfil de ', authorProfile:'Abrir o perfil Google de '
    },
    nl: {
      title:'Google-reviews', loading:'Google-reviews laden…', retry:'Opnieuw proberen', error:'Google-reviews zijn momenteel niet beschikbaar.', empty:"De door Google aangeleverde selectie bevat geen geschreven reviews met 4 of 5 sterren.", loaded:function (n) { return n + ' reviews geladen.'; }, prev:'Vorige review', next:'Volgende review', reviewWord:'reviews', position:function (i,n) { return 'Review ' + i + ' van ' + n; }, visit:'Bezoek: ', posted:'Geplaatst ', translated:'Door Google vertaald.', disclosure:"Selectie uit de door Google aangeleverde reviews: 4 en 5 sterren, hoogste score eerst, daarna de nieuwste bij gelijke score.", policy:'Google-beleid voor reviews', all:'Alle reviews', keyboard:'Gebruik de linker- en rechterpijl om door reviews te bladeren.', rating:function (v) { return 'Gemiddelde Google-score: ' + v + ' van de 5'; }, avatar:'Profielfoto van ', authorProfile:'Google-profiel openen van '
    },
    ar: {
      title:'تقييمات Google', loading:'جارٍ تحميل تقييمات Google…', retry:'أعد المحاولة', error:'تقييمات Google غير متاحة الآن.', empty:"لا يتوفر تقييم مكتوب من 4 أو 5 نجوم ضمن الاختيار الذي يقدمه Google.", loaded:function (n) { return 'تم تحميل ' + n + ' من التقييمات.'; }, prev:'التقييم السابق', next:'التقييم التالي', reviewWord:'تقييمات', position:function (i,n) { return 'التقييم ' + i + ' من ' + n; }, visit:'تاريخ الزيارة: ', posted:'نُشر ', translated:'ترجمته Google.', disclosure:"اختيار من التقييمات التي يقدمها Google: 4 و5 نجوم، الأعلى تقييمًا أولًا ثم الأحدث عند تساوي التقييم.", policy:'سياسة Google بشأن التقييمات', all:'كل التقييمات', keyboard:'استخدم السهمين الأيمن والأيسر لاستعراض التقييمات.', rating:function (v) { return 'متوسط تقييم Google: ' + v + ' من 5'; }, avatar:'صورة الملف الشخصي لـ ', authorProfile:'فتح ملف Google الشخصي لـ '
    },
    zh: {
      title:'Google 评价', loading:'正在加载 Google 评价…', retry:'重试', error:'目前无法加载 Google 评价。', empty:"Google 提供的精选评价中暂无4星或5星文字评价。", loaded:function (n) { return '已加载 ' + n + ' 条评论。'; }, prev:'上一条评论', next:'下一条评论', reviewWord:'条评价', position:function (i,n) { return '第 ' + i + ' 条，共 ' + n + ' 条'; }, visit:'到访时间：', posted:'发布于 ', translated:'由 Google 翻译。', disclosure:"从 Google 提供的评价中精选：4星和5星，优先按评分从高到低排列，同分时较新的优先。", policy:'Google 用户内容政策', all:'查看所有评价', keyboard:'使用左右方向键浏览评论。', rating:function (v) { return 'Google 平均评分：' + v + ' / 5'; }, avatar:'头像：', authorProfile:'打开 Google 个人资料：'
    },
    uk: {
      title:'Відгуки Google', loading:'Завантаження відгуків Google…', retry:'Спробувати ще раз', error:'Відгуки Google зараз недоступні.', empty:"У вибірці Google немає письмових відгуків із 4 або 5 зірками.", loaded:function (n) { return 'Завантажено відгуків: ' + n + '.'; }, prev:'Попередній відгук', next:'Наступний відгук', reviewWord:'відгуків', position:function (i,n) { return 'Відгук ' + i + ' з ' + n; }, visit:'Візит: ', posted:'Опубліковано ', translated:'Перекладено Google.', disclosure:"Вибірка з відгуків, наданих Google: 4 і 5 зірок, спочатку найвища оцінка, за однакової оцінки — найновіші.", policy:'Правила Google щодо відгуків', all:'Усі відгуки', keyboard:'Перегортайте відгуки стрілками ліворуч і праворуч.', rating:function (v) { return 'Середня оцінка Google: ' + v + ' з 5'; }, avatar:'Фото профілю: ', authorProfile:'Відкрити профіль Google: '
    },
    ja: {
      title:'Google のクチコミ', loading:'Google のクチコミを読み込み中…', retry:'再試行', error:'現在 Google のクチコミを表示できません。', empty:"Googleから提供されたクチコミに星4・5のテキスト付き評価はありません。", loaded:function (n) { return n + ' 件のクチコミを読み込みました。'; }, prev:'前のクチコミ', next:'次のクチコミ', reviewWord:'件のクチコミ', position:function (i,n) { return n + ' 件中 ' + i + ' 件目'; }, visit:'訪問時期：', posted:'投稿日：', translated:'Google による翻訳です。', disclosure:"Googleから提供されたクチコミから選出：星4・5の評価を高い順に、同評価では新しい順に表示します。", policy:'Google のクチコミに関するポリシー', all:'すべてのクチコミ', keyboard:'左右の矢印キーでクチコミを切り替えます。', rating:function (v) { return 'Google の平均評価：5 点中 ' + v; }, avatar:'プロフィール写真：', authorProfile:'Google プロフィールを開く：'
    },
    ko: {
      title:'Google 리뷰', loading:'Google 리뷰를 불러오는 중…', retry:'다시 시도', error:'현재 Google 리뷰를 이용할 수 없습니다.', empty:"Google에서 제공한 리뷰 중 별점 4점 또는 5점의 글 리뷰가 없습니다.", loaded:function (n) { return '리뷰 ' + n + '개를 불러왔습니다.'; }, prev:'이전 리뷰', next:'다음 리뷰', reviewWord:'개 리뷰', position:function (i,n) { return n + '개 중 ' + i + '번째 리뷰'; }, visit:'방문 시기: ', posted:'게시일 ', translated:'Google 번역본입니다.', disclosure:"Google에서 제공한 리뷰 중 선택: 별점 4점과 5점, 높은 평점순이며 같은 평점에서는 최신순입니다.", policy:'Google 리뷰 정책', all:'모든 리뷰', keyboard:'왼쪽 및 오른쪽 화살표 키로 리뷰를 둘러보세요.', rating:function (v) { return 'Google 평균 평점: 5점 만점에 ' + v; }, avatar:'프로필 사진: ', authorProfile:'Google 프로필 열기: '
    },
    pl: {
      title:'Opinie Google', loading:'Wczytywanie opinii Google…', retry:'Spróbuj ponownie', error:'Opinie Google są teraz niedostępne.', empty:"Wśród opinii dostarczonych przez Google nie ma pisemnych ocen z 4 lub 5 gwiazdkami.", loaded:function (n) { return 'Wczytano opinii: ' + n + '.'; }, prev:'Poprzednia opinia', next:'Następna opinia', reviewWord:'opinii', position:function (i,n) { return 'Opinia ' + i + ' z ' + n; }, visit:'Wizyta: ', posted:'Opublikowano ', translated:'Tekst przetłumaczony przez Google.', disclosure:"Wybór spośród opinii dostarczonych przez Google: 4 i 5 gwiazdek, od najwyższej oceny, a przy tej samej ocenie od najnowszych.", policy:'Zasady Google dotyczące opinii', all:'Wszystkie opinie', keyboard:'Użyj strzałek w lewo i w prawo, aby przeglądać opinie.', rating:function (v) { return 'Średnia ocena Google: ' + v + ' na 5'; }, avatar:'Zdjęcie profilowe: ', authorProfile:'Otwórz profil Google: '
    },
    tr: {
      title:'Google yorumları', loading:'Google yorumları yükleniyor…', retry:'Tekrar dene', error:'Google yorumları şu anda kullanılamıyor.', empty:"Google tarafından sağlanan seçkide 4 veya 5 yıldızlı yazılı yorum yok.", loaded:function (n) { return n + ' yorum yüklendi.'; }, prev:'Önceki yorum', next:'Sonraki yorum', reviewWord:'yorum', position:function (i,n) { return n + ' yorumdan ' + i + '. yorum'; }, visit:'Ziyaret: ', posted:'Yayınlanma ', translated:'Google tarafından çevrildi.', disclosure:"Google tarafından sağlanan yorumlardan seçilmiştir: 4 ve 5 yıldız, önce en yüksek puan, eşit puanlarda en yeniler.", policy:'Google yorum politikası', all:'Tüm yorumlar', keyboard:'Yorumlar arasında gezinmek için sol ve sağ ok tuşlarını kullanın.', rating:function (v) { return 'Google ortalama puanı: 5 üzerinden ' + v; }, avatar:'Profil fotoğrafı: ', authorProfile:'Google profilini aç: '
    },
    hi: {
      title:'Google समीक्षाएँ', loading:'Google समीक्षाएँ लोड हो रही हैं…', retry:'फिर से कोशिश करें', error:'अभी Google समीक्षाएँ उपलब्ध नहीं हैं।', empty:"Google से मिली समीक्षाओं में 4 या 5 सितारों वाली लिखित समीक्षा उपलब्ध नहीं है।", loaded:function (n) { return n + ' समीक्षाएँ लोड हुईं।'; }, prev:'पिछली समीक्षा', next:'अगली समीक्षा', reviewWord:'समीक्षाएँ', position:function (i,n) { return n + ' में से ' + i + 'वीं समीक्षा'; }, visit:'भेंट: ', posted:'प्रकाशित ', translated:'Google द्वारा अनुवादित।', disclosure:"Google से मिली समीक्षाओं में से चयन: 4 और 5 सितारे, पहले सबसे ऊँची रेटिंग, समान रेटिंग पर सबसे नई समीक्षा।", policy:'Google की समीक्षा नीति', all:'सभी समीक्षाएँ', keyboard:'समीक्षाएँ देखने के लिए बाएँ और दाएँ तीर कुंजियों का उपयोग करें।', rating:function (v) { return 'Google की औसत रेटिंग: 5 में से ' + v; }, avatar:'प्रोफ़ाइल फ़ोटो: ', authorProfile:'Google प्रोफ़ाइल खोलें: '
    }
  };

  var ROTATION_COPY = {
    fr:{ pause:'Mettre en pause le défilement automatique des avis', resume:'Reprendre le défilement automatique des avis', reduced:'Défilement automatique désactivé par la préférence de mouvement réduit' },
    en:{ pause:'Pause automatic review rotation', resume:'Resume automatic review rotation', reduced:'Automatic review rotation disabled by your reduced-motion preference' },
    es:{ pause:'Pausar el cambio automático de opiniones', resume:'Reanudar el cambio automático de opiniones', reduced:'Cambio automático desactivado por la preferencia de movimiento reducido' },
    de:{ pause:'Automatischen Bewertungswechsel pausieren', resume:'Automatischen Bewertungswechsel fortsetzen', reduced:'Automatischer Bewertungswechsel wegen der Einstellung für reduzierte Bewegung deaktiviert' },
    it:{ pause:'Metti in pausa lo scorrimento automatico delle recensioni', resume:'Riprendi lo scorrimento automatico delle recensioni', reduced:'Rotazione automatica disattivata per la preferenza di movimento ridotto' },
    pt:{ pause:'Pausar a rotação automática das avaliações', resume:'Retomar a rotação automática das avaliações', reduced:'Rotação automática desativada pela preferência de movimento reduzido' },
    nl:{ pause:'Automatisch doorschuiven van reviews pauzeren', resume:'Automatisch doorschuiven van reviews hervatten', reduced:'Automatisch doorschuiven uitgeschakeld vanwege de voorkeur voor minder beweging' },
    ar:{ pause:'إيقاف التبديل التلقائي للتقييمات مؤقتًا', resume:'استئناف التبديل التلقائي للتقييمات', reduced:'التبديل التلقائي معطّل بسبب تفضيل تقليل الحركة' },
    zh:{ pause:'暂停自动切换评价', resume:'恢复自动切换评价', reduced:'因减少动态效果偏好，已停用自动切换' },
    uk:{ pause:'Призупинити автоматичне гортання відгуків', resume:'Відновити автоматичне гортання відгуків', reduced:'Автогортання вимкнено через налаштування зменшення руху' },
    ja:{ pause:'クチコミの自動切り替えを一時停止', resume:'クチコミの自動切り替えを再開', reduced:'動きを抑える設定により自動切り替えを無効にしました' },
    ko:{ pause:'리뷰 자동 넘기기 일시 정지', resume:'리뷰 자동 넘기기 재개', reduced:'동작 줄이기 설정에 따라 자동 넘기기가 비활성화되었습니다' },
    pl:{ pause:'Wstrzymaj automatyczne przewijanie opinii', resume:'Wznów automatyczne przewijanie opinii', reduced:'Automatyczne przewijanie wyłączone z powodu ustawienia ograniczenia ruchu' },
    tr:{ pause:'Yorumların otomatik geçişini duraklat', resume:'Yorumların otomatik geçişini sürdür', reduced:'Hareketi azaltma tercihi nedeniyle otomatik geçiş devre dışı' },
    hi:{ pause:'समीक्षाओं का स्वचालित बदलाव रोकें', resume:'समीक्षाओं का स्वचालित बदलाव फिर शुरू करें', reduced:'कम गति की प्राथमिकता के कारण स्वचालित बदलाव बंद है' }
  };

  var LOCALES = { fr:'fr-FR', en:'en-GB', es:'es-ES', de:'de-DE', it:'it-IT', pt:'pt-PT', nl:'nl-NL', ar:'ar', zh:'zh-CN', uk:'uk-UA', ja:'ja-JP', ko:'ko-KR', pl:'pl-PL', tr:'tr-TR', hi:'hi-IN' };
  var CAROUSEL_LABELS = { fr:'carrousel', en:'carousel', es:'carrusel', de:'Karussell', it:'carosello', pt:'carrossel', nl:'carrousel', ar:'عرض دوّار', zh:'轮播', uk:'карусель', ja:'カルーセル', ko:'캐러셀', pl:'karuzela', tr:'kaydırmalı liste', hi:'कैरोसेल' };
  var MAP_DATA_LABELS = { fr:'Données cartographiques : ', en:'Map data: ', es:'Datos del mapa: ', de:'Kartendaten: ', it:'Dati cartografici: ', pt:'Dados do mapa: ', nl:'Kaartgegevens: ', ar:'بيانات الخريطة: ', zh:'地图数据：', uk:'Дані карти: ', ja:'地図データ：', ko:'지도 데이터: ', pl:'Dane mapy: ', tr:'Harita verileri: ', hi:'मानचित्र डेटा: ' };
  var state = 'idle';
  var reviews = [];
  var current = 0;
  var placeUrl = allReviews.href;
  var place = null;
  var sdkPromise = null;
  var loadedSdkLanguage = null;
  var reviewsLanguage = null;
  var translationCache = {};
  var requestPromise = null;
  var pointerStart = null;
  var carouselResizeObserver = null;
  var ratingAnimationObserver = null;
  var ratingAnimationStarted = false;
  var measurementFrame = 0;
  var measuredViewportWidth = 0;
  var autoAdvanceTimer = null;
  var autoRotationObserver = null;
  var carouselInView = true;
  var carouselHovered = false;
  var reducedMotionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reducedMotion = !!(reducedMotionQuery && reducedMotionQuery.matches);
  var rotationEnabled = !reducedMotion;

  function lang() {
    var value = String(document.documentElement.lang || 'fr').toLowerCase().split('-')[0];
    return COPY[value] ? value : 'fr';
  }
  function copy() { return COPY[lang()]; }
  function locale() { return LOCALES[lang()] || 'fr-FR'; }
  function number(value, options) {
    try { return new Intl.NumberFormat(locale(), options || {}).format(value); }
    catch (error) { return String(value); }
  }
  function safeUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(String(value), window.location.href);
      return url.protocol === 'https:' ? url.href : '';
    } catch (error) { return ''; }
  }
  function localisedText(value) {
    if (typeof value === 'string') return value;
    return value && typeof value.text === 'string' ? value.text : '';
  }
  function setStatus() {
    var c = copy();
    section.setAttribute('data-reviews-state', state);
    if (state === 'loading') status.textContent = c.loading;
    else if (state === 'error') status.textContent = c.error;
    else if (state === 'empty') status.textContent = c.empty;
    else status.textContent = '';
  }
  function applyLanguage() {
    var c = copy();
    var newLang = lang();
    var langChanged = reviewsLanguage && reviewsLanguage !== newLang;
    section.setAttribute('aria-label', c.title);
    title.textContent = c.title;
    loadButton.textContent = c.retry;
    loadButton.hidden = state !== 'error';
    loadButton.disabled = state === 'loading';
    loadButton.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
    loadButton.setAttribute('aria-label', c.retry);
    previous.setAttribute('aria-label', c.prev);
    next.setAttribute('aria-label', c.next);
    carousel.setAttribute('aria-label', c.title);
    carousel.setAttribute('aria-roledescription', CAROUSEL_LABELS[newLang] || 'carousel');
    viewport.setAttribute('aria-roledescription', CAROUSEL_LABELS[newLang] || 'carousel');
    viewport.setAttribute('aria-label', c.keyboard);
    dots.setAttribute('aria-label', c.title);
    disclosureText.textContent = c.disclosure;
    policy.textContent = c.policy;
    allReviews.textContent = c.all;
    setStatus();
    updateRotationControl();
    if (place) renderSummary(place);
    if (reviews.length) {
      renderSlide(0);
      scheduleCarouselMeasurement();
      if (langChanged) {
        // L'utilisateur a changé de langue : on recharge les avis dans sa langue
        loadReviews(true);
      }
    }
  }
  function updateRotationControl() {
    var labels = ROTATION_COPY[lang()] || ROTATION_COPY.fr;
    var multiple = reviews.length > 1;
    var label = reducedMotion ? labels.reduced : (rotationEnabled ? labels.pause : labels.resume);
    rotation.hidden = !multiple;
    rotation.disabled = !!reducedMotion;
    rotation.setAttribute('aria-label', label);
    rotation.title = label;
    rotationPath.setAttribute('d', !reducedMotion && rotationEnabled
      ? 'M6 4h4v16H6zM14 4h4v16h-4z'
      : 'M8 5v14l11-7z');
    position.setAttribute('aria-live', rotationEnabled && !reducedMotion ? 'off' : 'polite');
  }
  function clearAutoAdvance() {
    if (autoAdvanceTimer !== null) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }
  function canAutoAdvance() {
    return reviews.length > 1 && rotationEnabled && !reducedMotion &&
      !carousel.hidden && carouselInView && !carouselHovered &&
      (!document.visibilityState || document.visibilityState !== 'hidden');
  }
  function readingDuration() {
    var characters = Array.from(reviews[current].text).length;
    return Math.max(8000, 6000 + Math.ceil(characters / 14 * 1000));
  }
  function scheduleAutoAdvance() {
    clearAutoAdvance();
    if (!canAutoAdvance()) return;
    autoAdvanceTimer = window.setTimeout(function () {
      autoAdvanceTimer = null;
      if (!canAutoAdvance()) return;
      goTo(current + 1, 1, true);
    }, readingDuration());
  }
  function stopRotationForInteraction() {
    rotationEnabled = false;
    clearAutoAdvance();
    updateRotationControl();
  }
  function observeCarouselVisibility() {
    if (typeof window.IntersectionObserver !== 'function' || autoRotationObserver) return;
    carouselInView = false;
    autoRotationObserver = new window.IntersectionObserver(function (entries) {
      if (!entries.length) return;
      carouselInView = entries.some(function (entry) { return entry.isIntersecting; });
      if (carouselInView) scheduleAutoAdvance();
      else clearAutoAdvance();
    }, { threshold:0 });
    autoRotationObserver.observe(section);
  }
  function handleReducedMotionChange(event) {
    reducedMotion = event ? !!event.matches : !!(reducedMotionQuery && reducedMotionQuery.matches);
    if (reducedMotion) rotationEnabled = false;
    updateRotationControl();
    if (reducedMotion) clearAutoAdvance();
    else scheduleAutoAdvance();
  }
  function visitDate(review) {
    var year = Number(review.visitDateYear || (review.visitDate && review.visitDate.year) || 0);
    var month = review.visitDateMonth;
    if (month === undefined || month === null || month === '') {
      var date = review.visitDate;
      month = date && date.month !== undefined ? Number(date.month) - 1 : NaN;
    } else {
      month = Number(month); // Places JavaScript API uses zero-based months.
    }
    if (!year || !Number.isFinite(month) || month < 0 || month > 11) return '';
    try {
      return new Intl.DateTimeFormat(locale(), { month:'long', year:'numeric', timeZone:'UTC' })
        .format(new Date(Date.UTC(year, month, 1)));
    } catch (error) { return ''; }
  }
  function publishedDate(review) {
    var relative = String(review.relativePublishTimeDescription || '').trim();
    if (relative) return relative;
    if (!review.publishTime) return '';
    var date = new Date(review.publishTime);
    if (!Number.isFinite(date.getTime())) return '';
    try { return new Intl.DateTimeFormat(locale(), { month:'short', year:'numeric', timeZone:'UTC' }).format(date); }
    catch (error) { return ''; }
  }
  function normalizeReview(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var author = raw.authorAttribution || {};
    var authorName = String(author.displayName || '').trim();
    var original = localisedText(raw.originalText) || localisedText(raw.text);
    var translated = localisedText(raw.text) || original;
    var text = translated;
    text = String(text || '').replace(/\r\n?/g, '\n').trim();
    original = String(original || '').replace(/\r\n?/g, '\n').trim();
    if (!authorName || !text) return null;
    return {
      rating: Number(raw.rating),
      publishedAt: Number.isFinite(new Date(raw.publishTime).getTime()) ? new Date(raw.publishTime).getTime() : 0,
      author: authorName,
      authorUrl: safeUrl(author.uri),
      photoUrl: safeUrl(author.photoURI || author.photoUri),
      text: text,
      originalText: original,
      textLanguage: String(raw.textLanguageCode || raw.originalTextLanguageCode || lang()),
      originalTextLanguageCode: String(raw.originalTextLanguageCode || raw.textLanguageCode || 'fr').toLowerCase(),
      translated: !!(raw.textLanguageCode && raw.originalTextLanguageCode &&
        String(raw.textLanguageCode).toLowerCase() !== String(raw.originalTextLanguageCode).toLowerCase()),
      visit: visitDate(raw),
      published: publishedDate(raw)
    };
  }
  function setPlaceLinks(url) {
    var trusted = safeUrl(url) || placeUrl;
    if (!trusted) return;
    placeUrl = trusted;
    allReviews.href = trusted;
  }
  function startRatingAnimation() {
    if (ratingAnimationStarted || summary.hidden) return;
    ratingAnimationStarted = true;
    summary.classList.add('is-animating');
  }
  function animateRatingWhenVisible() {
    if (ratingAnimationStarted || summary.hidden || ratingAnimationObserver) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ratingAnimationStarted = true;
      return;
    }
    if (!('IntersectionObserver' in window)) {
      startRatingAnimation();
      return;
    }
    ratingAnimationObserver = new window.IntersectionObserver(function (entries, observer) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      ratingAnimationObserver = null;
      startRatingAnimation();
    }, { threshold:0.35 });
    ratingAnimationObserver.observe(summary);
  }
  function renderSummary(value) {
    var rating = Number(value.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) return;
    var formatted = number(rating, { minimumFractionDigits:1, maximumFractionDigits:1 });
    score.textContent = formatted + '/5';
    starsFill.style.width = (Math.max(0, Math.min(5, rating)) / 5 * 100).toFixed(1) + '%';
    stars.setAttribute('aria-label', copy().rating(formatted));
    summary.hidden = false;
    animateRatingWhenVisible();
  }
  function makeAuthor(review) {
    var wrap = document.createElement('span');
    wrap.className = 'google-reviews-author-wrap';
    if (review.photoUrl) {
      var photo = document.createElement('img');
      photo.className = 'google-reviews-avatar';
      photo.width = 32;
      photo.height = 32;
      photo.loading = 'lazy';
      photo.decoding = 'async';
      photo.alt = copy().avatar + review.author;
      photo.src = review.photoUrl;
      photo.addEventListener('error', function () {
        photo.hidden = true;
        photo.removeAttribute('src');
        photo.alt = '';
      }, { once:true });
      wrap.appendChild(photo);
    }
    var name = document.createElement('span');
    name.className = 'google-reviews-author';
    name.textContent = review.author;
    name.setAttribute('translate', 'no');
    name.setAttribute('lang', review.textLanguage || lang());
    wrap.appendChild(name);
    /* Google requires the author profile URI; keep it separate so the name itself stays plain text. */
    if (review.authorUrl) {
      var profileLabel = copy().authorProfile + review.author;
      var profile = document.createElement('a');
      profile.className = 'google-reviews-author-profile';
      profile.href = review.authorUrl;
      profile.target = '_blank';
      profile.rel = 'noopener noreferrer';
      profile.title = profileLabel;
      profile.setAttribute('aria-label', profileLabel);
      profile.setAttribute('translate', 'no');
      var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 16 16');
      icon.setAttribute('aria-hidden', 'true');
      var shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      shape.setAttribute('d', 'M9 2h5v5M14 2 7 9M12 9v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3');
      icon.appendChild(shape);
      profile.appendChild(icon);
      wrap.appendChild(profile);
    }
    return wrap;
  }
  function createReviewSlide(review, index, direction) {
    var c = copy();
    var article = document.createElement('article');
    article.className = 'google-reviews-slide';
    article.setAttribute('role', 'group');
    article.setAttribute('aria-roledescription', c.position(index + 1, reviews.length));
    article.setAttribute('aria-label', c.position(index + 1, reviews.length));
    article.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');

    var quote = document.createElement('blockquote');
    quote.className = 'google-reviews-quote';
    quote.textContent = review.text;
    quote.setAttribute('translate', 'no');
    quote.setAttribute('lang', review.textLanguage || lang());
    quote.setAttribute('dir', /^ar(?:-|$)/i.test(review.textLanguage) ? 'rtl' : 'ltr');
    article.appendChild(quote);

    var meta = document.createElement('div');
    meta.className = 'google-reviews-meta';
    meta.appendChild(makeAuthor(review));
    if (review.visit) {
      var visit = document.createElement('span');
      visit.className = 'google-reviews-date';
      visit.textContent = c.visit + review.visit;
      meta.appendChild(visit);
    }
    if (review.published) {
      var published = document.createElement('span');
      published.className = 'google-reviews-date';
      published.textContent = c.posted + review.published;
      meta.appendChild(published);
    }
    article.appendChild(meta);

    if (review.translated) {
      var translated = document.createElement('p');
      translated.className = 'google-reviews-translated';
      translated.textContent = c.translated;
      translated.setAttribute('translate', 'no');
      translated.style.margin = '9px 0 0';
      translated.style.fontSize = '.7rem';
      article.appendChild(translated);
    }

    if (direction < 0) article.classList.add('is-entering-previous');
    else if (direction > 0) article.classList.add('is-entering-next');
    return article;
  }
  function measureCarouselHeight() {
    if (!reviews.length || carousel.hidden) return;
    var width = viewport.clientWidth;
    if (!width) return;

    var measuring = document.createElement('div');
    measuring.className = 'google-reviews-measure';
    measuring.setAttribute('aria-hidden', 'true');
    measuring.style.width = width + 'px';
    section.appendChild(measuring);

    var maximum = 0;
    reviews.forEach(function (review, index) {
      var article = createReviewSlide(review, index, 0);
      measuring.replaceChildren(article);
      maximum = Math.max(maximum, article.getBoundingClientRect().height);
    });
    measuring.remove();

    var minimum = parseFloat(window.getComputedStyle(viewport).minHeight) || 0;
    viewport.style.height = Math.ceil(Math.max(maximum, minimum)) + 'px';
    measuredViewportWidth = width;
  }
  function scheduleCarouselMeasurement() {
    if (!reviews.length || carousel.hidden || measurementFrame) return;
    var requestFrame = typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame.bind(window)
      : function (callback) { return window.setTimeout(callback, 16); };
    measurementFrame = requestFrame(function () {
      measurementFrame = 0;
      measureCarouselHeight();
    });
  }
  function observeCarouselWidth() {
    if (typeof window.ResizeObserver === 'function' && !carouselResizeObserver) {
      carouselResizeObserver = new window.ResizeObserver(function (entries) {
        var width = Math.round(entries[0].contentRect.width);
        if (width && Math.abs(width - measuredViewportWidth) > 1) scheduleCarouselMeasurement();
      });
      carouselResizeObserver.observe(viewport);
    }
  }
  function renderSlide(direction) {
    if (!reviews.length) return;
    var c = copy();
    slide.replaceChildren(createReviewSlide(reviews[current], current, direction || 0));
    position.textContent = c.position(current + 1, reviews.length);
    position.hidden = false;
    Array.prototype.forEach.call(dots.children, function (dot, index) {
      dot.setAttribute('aria-current', index === current ? 'true' : 'false');
      dot.setAttribute('aria-label', c.position(index + 1, reviews.length));
    });
  }
  function goTo(index, direction, automatic) {
    if (!reviews.length) return;
    if (!automatic) stopRotationForInteraction();
    var total = reviews.length;
    current = (index + total) % total;
    renderSlide(direction || 1);
    scheduleAutoAdvance();
  }
  function renderCarousel(items) {
    clearAutoAdvance();
    // Google ne fournit qu'une sélection limitée : ne pas la présenter comme exhaustive.
    reviews = items.map(normalizeReview).filter(function(review) {
      return review && Number.isFinite(review.rating) && review.rating >= 4 && review.rating <= 5;
    }).sort(function(a,b) {
      return b.rating - a.rating || b.publishedAt - a.publishedAt;
    });
    current = 0;
    position.textContent = '';
    position.hidden = true;
    disclosure.hidden = false;
    updateRotationControl();
    if (!reviews.length) {
      if (carouselResizeObserver) {
        carouselResizeObserver.disconnect();
        carouselResizeObserver = null;
      }
      if (autoRotationObserver) {
        autoRotationObserver.disconnect();
        autoRotationObserver = null;
      }
      carouselInView = true;
      measuredViewportWidth = 0;
      carousel.hidden = true;
      dots.hidden = true;
      previous.hidden = true;
      next.hidden = true;
      state = 'empty';
      loadButton.hidden = true;
      loadButton.disabled = false;
      loadButton.setAttribute('aria-busy', 'false');
      setStatus();
      return;
    }
    carousel.hidden = false;
    var multiple = reviews.length > 1;
    updateRotationControl();
    previous.hidden = !multiple;
    next.hidden = !multiple;
    dots.hidden = !multiple;
    dots.replaceChildren();
    if (multiple) {
      reviews.forEach(function (_review, index) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'google-reviews-dot';
        dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
        dot.setAttribute('aria-label', copy().position(index + 1, reviews.length));
        dot.addEventListener('click', function () { goTo(index, index >= current ? 1 : -1); });
        dots.appendChild(dot);
      });
    }
    state = 'loaded';
    loadButton.hidden = true;
    loadButton.disabled = false;
    loadButton.setAttribute('aria-busy', 'false');
    setStatus();
    renderSlide(1);
    observeCarouselWidth();
    observeCarouselVisibility();
    measureCarouselHeight();
    scheduleAutoAdvance();
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(scheduleCarouselMeasurement).catch(function () {});
    }
  }
  function renderAttributions(items) {
    attributions.replaceChildren();
    var usable = Array.isArray(items) ? items.filter(function (item) {
      return item && String(item.provider || '').trim();
    }) : [];
    usable.forEach(function (item, index) {
      if (index) attributions.appendChild(document.createTextNode(' · '));
      if (!index) attributions.appendChild(document.createTextNode(MAP_DATA_LABELS[lang()] || MAP_DATA_LABELS.fr));
      var label = String(item.provider).trim();
      var url = safeUrl(item.providerURI || item.providerUri);
      if (url) {
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        attributions.appendChild(link);
      } else {
        attributions.appendChild(document.createTextNode(label));
      }
    });
    attributions.hidden = usable.length === 0;
  }
  function loadMapsLibrary(key, language) {
    if (sdkPromise && loadedSdkLanguage === language) return sdkPromise;
    // Si la langue change, on tente de recharger la librairie Google
    if (sdkPromise && loadedSdkLanguage !== language) {
      try {
        var oldScripts = document.querySelectorAll('script[data-google-reviews-sdk]');
        oldScripts.forEach(function (s) { s.remove(); });
      } catch (e) {}
      // On ne peut pas vraiment décharger google.maps, mais on invalide la promesse
      // pour forcer un nouveau chargement avec la nouvelle langue.
      sdkPromise = null;
      loadedSdkLanguage = null;
      try { delete window.google; } catch (e) { window.google = undefined; }
      try { delete window.__lcgGoogleReviewsReady; } catch (e) {}
    }
    loadedSdkLanguage = language;
    sdkPromise = new Promise(function (resolve, reject) {
      function importPlaces() {
        var maps = window.google && window.google.maps;
        if (!maps || typeof maps.importLibrary !== 'function') return false;
        try {
          Promise.resolve(maps.importLibrary('places')).then(resolve, reject);
        } catch (error) {
          reject(error);
        }
        return true;
      }
      if (importPlaces()) return;

      var callbackName = '__lcgGoogleReviewsReady';
      var script = document.createElement('script');
      script.async = true;
      script.dataset.googleReviewsSdk = 'true';
      function clearCallback() {
        try { delete window[callbackName]; }
        catch (error) { window[callbackName] = undefined; }
      }
      window[callbackName] = function () {
        clearCallback();
        if (!importPlaces()) reject(new Error('sdk'));
      };
      var params = new URLSearchParams({
        key:key,
        v:'weekly',
        loading:'async',
        libraries:'places',
        language:language,
        region:'FR',
        callback:callbackName
      });
      script.src = 'https://maps.googleapis.com/maps/api/js?' + params.toString();
      script.onerror = function () {
        clearCallback();
        reject(new Error('network'));
      };
      document.head.appendChild(script);
    }).catch(function (error) {
      sdkPromise = null;
      loadedSdkLanguage = null;
      throw error;
    });
    return sdkPromise;
  }

  function fetchPlaceViaRest(config, language) {
    var langCode = LOCALES[language] || language;
    // Places API New : on tente d'abord avec le code complet (zh-CN), puis court (zh)
    var shortLang = String(language).toLowerCase();
    var candidates = [langCode, shortLang];
    var unique = [];
    candidates.forEach(function (c) { if (c && unique.indexOf(c) === -1) unique.push(c); });
    // On tente le premier, en cas d'echec on retombera sur la librairie JS
    var url = 'https://places.googleapis.com/v1/places/' + encodeURIComponent(config.place_id) + '?languageCode=' + encodeURIComponent(unique[0]);
    return fetch(url, {
      headers: {
        'X-Goog-Api-Key': config.cle_api,
        'X-Goog-FieldMask': 'rating,googleMapsUri,reviews,attributions'
      }
    }).then(function (resp) {
      if (!resp.ok) throw new Error('rest-' + resp.status);
      return resp.json();
    });
  }

  function translateViaMyMemory(text, fromLang, toLang) {
    if (!text || !toLang) return Promise.resolve(text);
    fromLang = (fromLang || 'auto').toLowerCase().split('-')[0];
    toLang = toLang.toLowerCase().split('-')[0];
    if (fromLang === toLang) return Promise.resolve(text);
    var cacheKey = fromLang + '|' + toLang + '|' + text;
    if (translationCache[cacheKey]) return Promise.resolve(translationCache[cacheKey]);
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent(fromLang + '|' + toLang);
    return fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      var translated = data && data.responseData && data.responseData.translatedText ? data.responseData.translatedText : text;
      translationCache[cacheKey] = translated;
      return translated;
    }).catch(function () { return text; });
  }

  function translateExistingReviews(targetLang) {
    if (!reviews.length) return Promise.resolve();
    var c = COPY[targetLang] || COPY.fr;
    // On traduit systématiquement si la langue cible diffère de la langue d'origine des avis
    // La plupart des avis sont en français, donc si targetLang != fr, on traduit
    var toLang = targetLang.toLowerCase();
    var needsTranslation = reviews.some(function (rv) {
      var src = (rv.originalTextLanguageCode || rv.textLanguage || 'fr').toLowerCase().split('-')[0];
      return src !== toLang;
    });
    // Même si Google a déjà traduit certains avis, on tente de traduire ceux qui restent en français
    // ou dont la langue ne correspond pas à la cible
    if (!needsTranslation && reviewsLanguage === targetLang) {
      return Promise.resolve();
    }
    status.textContent = c.loading;
    var promises = reviews.map(function (rv) {
      var srcLang = (rv.originalTextLanguageCode || rv.textLanguage || 'fr').toLowerCase();
      var srcShort = srcLang.split('-')[0];
      if (srcShort === toLang) {
        // Déjà dans la bonne langue
        return Promise.resolve(rv);
      }
      // On garde le texte original pour éviter la double traduction
      var sourceText = rv.originalText || rv.text;
      // Si Google avait déjà traduit dans la bonne langue, on garde
      if (rv.translated && rv.textLanguage && rv.textLanguage.toLowerCase().split('-')[0] === toLang) {
        return Promise.resolve(rv);
      }
      return translateViaMyMemory(sourceText, srcShort, toLang).then(function (translatedText) {
        // MyMemory renvoie parfois le même texte si échec, on garde quand même
        if (translatedText && translatedText.trim() && translatedText.trim().toLowerCase() !== sourceText.trim().toLowerCase()) {
          rv.text = translatedText;
          rv.textLanguage = toLang;
          rv.translated = true;
        } else {
          // Fallback : on tente la traduction via Google Translate gratuit (gtx)
          return translateViaGoogleGtx(sourceText, toLang).then(function (gtxText) {
            if (gtxText && gtxText.trim()) {
              rv.text = gtxText;
              rv.textLanguage = toLang;
              rv.translated = true;
            }
            return rv;
          });
        }
        return rv;
      }).catch(function () {
        // En cas d'erreur, on tente Google gtx
        return translateViaGoogleGtx(sourceText, toLang).then(function (gtxText) {
          if (gtxText) {
            rv.text = gtxText;
            rv.textLanguage = toLang;
            rv.translated = true;
          }
          return rv;
        });
      });
    });
    return Promise.all(promises).then(function () {
      renderSlide(0);
      scheduleCarouselMeasurement();
      setStatus();
    });
  }

  function translateViaGoogleGtx(text, toLang) {
    if (!text || !toLang) return Promise.resolve(text);
    toLang = toLang.toLowerCase().split('-')[0];
    var cacheKey = 'gtx|' + toLang + '|' + text;
    if (translationCache[cacheKey]) return Promise.resolve(translationCache[cacheKey]);
    var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' + encodeURIComponent(toLang) + '&dt=t&q=' + encodeURIComponent(text);
    return fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      try {
        var translated = '';
        if (Array.isArray(data) && Array.isArray(data[0])) {
          data[0].forEach(function (chunk) {
            if (chunk && chunk[0]) translated += chunk[0];
          });
        }
        if (translated) {
          translationCache[cacheKey] = translated;
          return translated;
        }
        return text;
      } catch (e) { return text; }
    }).catch(function () { return text; });
  }


  function fetchConfiguration() {
    return fetch('assets/data/avis-google.json', { cache:'no-store', credentials:'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('config');
        return response.json();
      })
      .then(function (data) {
        if (!data || !String(data.place_id || '').trim() || !String(data.cle_api || '').trim()) {
          throw new Error('config');
        }
        return data;
      });
  }
  function loadReviews(forceReload) {
    var targetLang = lang();
    if (requestPromise) return requestPromise;
    if (!forceReload && (state === 'loaded' || state === 'empty') && reviewsLanguage === targetLang) return Promise.resolve();
    if (forceReload) {
      // On force le rechargement : on réinitialise l'état
      state = 'loading';
      reviewsLanguage = targetLang;
    } else if (state === 'loaded' || state === 'empty') {
      // Langue différente mais déjà chargée : on tente de traduire les avis existants
      if (reviewsLanguage !== targetLang && reviews.length) {
        reviewsLanguage = targetLang;
        return translateExistingReviews(targetLang);
      }
      return Promise.resolve();
    }
    state = 'loading';
    loadButton.disabled = true;
    loadButton.setAttribute('aria-busy', 'true');
    loadButton.textContent = copy().loading;
    setStatus();
    requestPromise = Promise.resolve()
      .then(fetchConfiguration)
      .then(function (config) {
        // On tente d'abord la REST API qui supporte languageCode par requête
        return fetchPlaceViaRest(config, targetLang).then(function (data) {
          // Format REST : data.rating, data.googleMapsUri, data.reviews
          place = data;
          reviewsLanguage = targetLang;
          setPlaceLinks(data.googleMapsUri || config.url || placeUrl);
          renderSummary(data);
          renderAttributions(data.attributions);
          renderCarousel(Array.isArray(data.reviews) ? data.reviews : []);
          if (document.activeElement === loadButton) {
            var focusTarget = reviews.length > 1 ? previous : viewport;
            focusTarget.focus({ preventScroll:true });
          }
        }).catch(function (restError) {
          // Fallback : librairie JS Maps (qui nécessite rechargement si langue change)
          return loadMapsLibrary(config.cle_api, targetLang).then(function (library) {
            if (!library || !library.Place) throw new Error('places');
            var target = new library.Place({ id:config.place_id });
            return target.fetchFields({
              fields:['rating','googleMapsURI','reviews','attributions']
            }).then(function () {
              place = target;
              reviewsLanguage = targetLang;
              setPlaceLinks(target.googleMapsURI || config.url || placeUrl);
              renderSummary(target);
              renderAttributions(target.attributions);
              renderCarousel(Array.isArray(target.reviews) ? target.reviews : []);
              if (document.activeElement === loadButton) {
                var focusTarget = reviews.length > 1 ? previous : viewport;
                focusTarget.focus({ preventScroll:true });
              }
            });
          });
        });
      })
      .catch(function () {
        state = 'error';
        loadButton.hidden = false;
        applyLanguage();
      })
      .then(function (result) {
        requestPromise = null;
        // Après chargement, on tente une traduction complémentaire si certains avis restent dans une autre langue
        if (state === 'loaded' && reviews.length) {
          return translateExistingReviews(targetLang).then(function () { return result; });
        }
        return result;
      }, function (error) {
        requestPromise = null;
        throw error;
      });
    return requestPromise;
  }

  previous.addEventListener('click', function () { goTo(current - 1, -1); });
  next.addEventListener('click', function () { goTo(current + 1, 1); });
  rotation.addEventListener('click', function () {
    if (reducedMotion) return;
    rotationEnabled = !rotationEnabled;
    updateRotationControl();
    if (rotationEnabled) scheduleAutoAdvance();
    else clearAutoAdvance();
  });
  carousel.addEventListener('focusin', stopRotationForInteraction);
  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType !== 'mouse') return;
    carouselHovered = true;
    clearAutoAdvance();
  });
  carousel.addEventListener('pointerleave', function (event) {
    if (event.pointerType !== 'mouse') return;
    carouselHovered = false;
    scheduleAutoAdvance();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') clearAutoAdvance();
    else scheduleAutoAdvance();
  });
  if (reducedMotionQuery) {
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(handleReducedMotionChange);
    }
  }
  loadButton.addEventListener('click', loadReviews);
  viewport.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current + (document.documentElement.dir === 'rtl' ? 1 : -1), -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + (document.documentElement.dir === 'rtl' ? -1 : 1), 1);
    }
  });
  viewport.addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'mouse') return;
    stopRotationForInteraction();
    pointerStart = { x:event.clientX, y:event.clientY };
  }, { passive:true });
  viewport.addEventListener('pointerup', function (event) {
    if (!pointerStart) return;
    var dx = pointerStart.x - event.clientX;
    var dy = pointerStart.y - event.clientY;
    pointerStart = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
    var forward = dx > 0;
    if (document.documentElement.dir === 'rtl') forward = !forward;
    goTo(current + (forward ? 1 : -1), forward ? 1 : -1);
  }, { passive:true });
  viewport.addEventListener('pointercancel', function () { pointerStart = null; }, { passive:true });
  window.addEventListener('resize', scheduleCarouselMeasurement, { passive:true });

  window.addEventListener('lcg-lang-changed', applyLanguage);
  window.addEventListener('lcg-i18n-ready', applyLanguage);
  applyLanguage();
  loadReviews();
})();
