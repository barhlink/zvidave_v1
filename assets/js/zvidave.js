/* Zvídavě.cz – interakce úvodní stránky. Bez knihoven, bez sběru dat. */
(function () {
  'use strict';
  var TEXTY = {
    "cs": {
      "add": "Přidat ",
      "remove": "Odebrat ",
      "pick": "Vyber čísla.",
      "missing": "Chybí {n}.",
      "exact": "Přesně {c}. Povedlo se.",
      "title": "Najdi čísla, jejichž součet je {c}",
      "over": "O {n} víc. Zkus jedno číslo odebrat."
    },
    "en": {
      "add": "Add ",
      "remove": "Remove ",
      "pick": "Pick some numbers.",
      "missing": "{n} to go.",
      "exact": "Exactly {c}. You found it.",
      "title": "Find numbers that add up to {c}",
      "over": "{n} too many. Try removing one number."
    },
    "fr": {
      "add": "Ajouter ",
      "remove": "Retirer ",
      "pick": "Choisis des nombres.",
      "missing": "Il manque {n}.",
      "exact": "Exactement {c}. Tu as trouvé.",
      "title": "Trouve des nombres dont la somme fait {c}",
      "over": "{n} de trop. Essaie de retirer un nombre."
    },
    "uk": {
      "add": "Додати ",
      "remove": "Прибрати ",
      "pick": "Вибери числа.",
      "missing": "Бракує {n}.",
      "exact": "Рівно {c}. Вийшло.",
      "title": "Знайди числа, сума яких дорівнює {c}",
      "over": "На {n} більше. Спробуй прибрати одне число."
    }
  };
  var tx = TEXTY[document.documentElement.lang] || TEXTY.cs;

  /* ---------- Zapamatovat zvolený jazyk ----------
     Kořen webu (/) podle toho příště pošle rovnou na správnou verzi (jinak na /cs/).
     Ukládá se jen v prohlížeči, nikam se neposílá. */
  var ulozJazyk = function (j) {
    try { localStorage.setItem('zvidave-jazyk', j); } catch (e) {}
  };
  document.querySelectorAll('.jazyky a[lang]').forEach(function (a) {
    a.addEventListener('click', function () { ulozJazyk(a.getAttribute('lang')); });
  });

  /* ---------- Nabídka jazyka podle prohlížeče ----------
     Nic nepřesměrovává: jen ukáže lištu s odkazem na verzi v jazyce prohlížeče.
     Nezobrazí se, když si návštěvník jazyk už jednou vybral (nebo lištu zavřel). */
  var NABIDKA = {
    cs: { text: 'Web je i\u00a0v\u00a0češtině.', odkaz: 'Přejít na českou verzi', zavrit: 'Zavřít' },
    en: { text: 'This website is also available in English.', odkaz: 'Go to the English version', zavrit: 'Close' },
    fr: { text: 'Ce site existe aussi en français.', odkaz: 'Voir la version française', zavrit: 'Fermer' },
    uk: { text: 'Цей сайт є також українською.', odkaz: 'Перейти до української версії', zavrit: 'Закрити' }
  };
  (function () {
    var tady = document.documentElement.lang;
    var prepinac = document.querySelector('.jazyky');
    if (!NABIDKA[tady] || !prepinac) return;
    try { if (localStorage.getItem('zvidave-jazyk')) return; } catch (e) { return; }
    var jazyky = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    var cil = null;
    for (var i = 0; i < jazyky.length && !cil; i++) {
      var j = String(jazyky[i]).slice(0, 2).toLowerCase();
      if (NABIDKA[j]) cil = j;
    }
    if (!cil || cil === tady) return;
    var n = NABIDKA[cil];
    var lista = document.createElement('div');
    lista.className = 'nabidka-jazyka';
    lista.setAttribute('lang', cil);
    lista.setAttribute('role', 'region');
    lista.setAttribute('aria-label', n.odkaz);
    lista.innerHTML = '<p></p><a class="tl tl-ruzove" hreflang="' + cil + '" href="../' + cil + '/"></a>' +
      '<button type="button" class="nabidka-zavrit"><span aria-hidden="true">×</span></button>';
    lista.querySelector('p').textContent = n.text;
    lista.querySelector('a').textContent = n.odkaz + ' →';
    lista.querySelector('button').setAttribute('aria-label', n.zavrit);
    lista.querySelector('a').addEventListener('click', function () { ulozJazyk(cil); });
    lista.querySelector('button').addEventListener('click', function () {
      ulozJazyk(tady);
      lista.remove();
    });
    var hlavicka = document.querySelector('.lista');
    hlavicka.parentNode.insertBefore(lista, hlavicka);
  })();

  /* ---------- Mobilní menu ---------- */
  var menuBtn = document.querySelector('.menu-tlacitko');
  var nav = document.getElementById('navigace');
  if (menuBtn && nav) {
    var zavri = function () {
      nav.classList.remove('otevreno');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', function () {
      var otevrit = !nav.classList.contains('otevreno');
      nav.classList.toggle('otevreno', otevrit);
      menuBtn.setAttribute('aria-expanded', String(otevrit));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]')) zavri();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('otevreno')) { zavri(); menuBtn.focus(); }
    });
  }

  /* ---------- Vlaštovka v logu ----------
     Na úvodní stránce klik spustí let (nedá se přerušit, dokud nepřistane).
     Na podstránkách by logo mělo normálně vést domů – tam stačí skript nevkládat. */
  var logo = document.getElementById('logo');
  if (logo) {
    var vlastovka = logo.querySelector('.vlastovka');
    logo.addEventListener('click', function (e) {
      e.preventDefault();
      if (!logo.classList.contains('leti')) logo.classList.add('leti');
    });
    if (vlastovka) {
      vlastovka.addEventListener('animationend', function () {
        logo.classList.remove('leti');
      });
    }
  }

  /* ---------- Lodička v patičce ---------- */
  var lodicka = document.querySelector('.lodicka');
  var pristav = document.querySelector('.pristav');
  if (lodicka && pristav) {
    var strana = 'vpravo';
    var pluje = false;
    lodicka.addEventListener('click', function () {
      if (pluje) return;
      pluje = true;
      pristav.classList.add('pluje');
      lodicka.classList.remove('vpravo', 'vlevo');
      lodicka.classList.add(strana === 'vpravo' ? 'pluje-zpet' : 'pluje-tam');
    });
    lodicka.addEventListener('animationend', function (e) {
      if (e.target !== lodicka) return;
      strana = strana === 'vpravo' ? 'vlevo' : 'vpravo';
      lodicka.classList.remove('pluje-tam', 'pluje-zpet');
      lodicka.classList.add(strana);
      pristav.classList.remove('pluje');
      pluje = false;
    });
  }

  /* ---------- Minihra: najdi čísla se zadaným součtem ----------
     Tři obtížnosti: do 10, do 20, do 100 (po desítkách). Každý příklad má
     nový náhodný cíl a dlaždice se skládají tak, aby řešení vždy existovalo. */
  var UROVNE = {
    10:  { cile: [5, 6, 7, 8, 9, 10], min: 1, max: 9, krok: 1 },
    20:  { cile: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], min: 1, max: 12, krok: 1 },
    100: { cile: [50, 60, 70, 80, 90, 100], min: 10, max: 90, krok: 10 }
  };
  var POCET = 9;
  var mrizka = document.getElementById('dlazdice');
  var soucetEl = document.getElementById('soucet');
  var cilEl = document.getElementById('cil');
  var nadpis = document.getElementById('hra-nadpis');
  var stavEl = document.getElementById('stav');
  var pruh = document.getElementById('pruh');
  var vypln = document.getElementById('pruh-vypln');
  var dalsi = document.getElementById('dalsi');
  var urovenTl = document.querySelectorAll('.uroven [data-uroven]');
  if (!mrizka) return;

  var nahodne = function (od, doN, krok) {
    return od + krok * Math.floor(Math.random() * ((doN - od) / krok + 1));
  };

  /* Řešení ze 2–3 čísel, zbytek dlaždic náhodně, pak zamíchat. */
  function novyPriklad(u, cil) {
    var r = UROVNE[u];
    if (cil === undefined) cil = r.cile[Math.floor(Math.random() * r.cile.length)];
    var reseni;
    for (var pokus = 0; pokus < 200; pokus++) {
      var kolik = cil >= 3 * r.min && Math.random() < 0.4 ? 3 : 2;
      reseni = [];
      var zbyva = cil;
      for (var k = 0; k < kolik - 1; k++) {
        var horni = Math.min(r.max, zbyva - r.min * (kolik - 1 - k));
        if (horni < r.min) break;
        var n = nahodne(r.min, horni, r.krok);
        reseni.push(n);
        zbyva -= n;
      }
      if (reseni.length === kolik - 1 && zbyva >= r.min && zbyva <= r.max) { reseni.push(zbyva); break; }
    }
    var cisla = reseni.slice();
    while (cisla.length < POCET) cisla.push(nahodne(r.min, r.max, r.krok));
    for (var i = cisla.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = cisla[i]; cisla[i] = cisla[j]; cisla[j] = t;
    }
    return { cil: cil, cisla: cisla };
  }

  var uroven = 10;
  var priklad = novyPriklad(10, 10); /* první příklad odpovídá textu v HTML (součet 10) */
  var vybrane = [];

  function vykresli() {
    var cil = priklad.cil;
    var cisla = priklad.cisla;
    nadpis.textContent = tx.title.replace('{c}', cil);
    cilEl.textContent = cil;
    pruh.setAttribute('aria-valuemax', String(cil));
    mrizka.textContent = '';
    cisla.forEach(function (n, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = n;
      var zap = vybrane.indexOf(i) !== -1;
      b.setAttribute('aria-pressed', String(zap));
      b.setAttribute('aria-label', (zap ? tx.remove : tx.add) + n);
      b.addEventListener('click', function () {
        if (vybrane.indexOf(i) !== -1) vybrane = vybrane.filter(function (x) { return x !== i; });
        else vybrane.push(i);
        vykresli();
        var tl = mrizka.children[i];
        if (tl) tl.focus();
      });
      mrizka.appendChild(b);
    });

    var soucet = vybrane.reduce(function (a, i) { return a + cisla[i]; }, 0);
    soucetEl.textContent = soucet;
    pruh.setAttribute('aria-valuenow', String(Math.min(soucet, cil)));
    vypln.style.width = Math.min(soucet / cil, 1) * 100 + '%';
    vypln.style.backgroundColor = soucet > cil ? 'var(--okrova)' : 'var(--zelena)';

    stavEl.classList.toggle('hotovo', soucet === cil);
    if (soucet === 0) stavEl.textContent = tx.pick;
    else if (soucet < cil) stavEl.textContent = tx.missing.replace('{n}', cil - soucet);
    else if (soucet === cil) stavEl.textContent = tx.exact.replace('{c}', cil);
    else stavEl.textContent = tx.over.replace('{n}', soucet - cil);
  }

  function dalsiPriklad() {
    var predchozi = priklad.cil;
    do { priklad = novyPriklad(uroven); } while (priklad.cil === predchozi && UROVNE[uroven].cile.length > 1);
    vybrane = [];
    vykresli();
  }

  urovenTl.forEach(function (b) {
    b.addEventListener('click', function () {
      uroven = Number(b.getAttribute('data-uroven'));
      urovenTl.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      dalsiPriklad();
    });
  });
  dalsi.addEventListener('click', dalsiPriklad);

  vykresli();
})();

// Lišta – po odjetí od začátku stránky dostane stín a logo se oddělí od úvodu
(function () {
  var lista = document.querySelector('.lista');
  if (!lista) return;
  function zkontroluj() { lista.classList.toggle('odjeta', window.scrollY > 8); }
  window.addEventListener('scroll', zkontroluj, { passive: true });
  zkontroluj();
})();
